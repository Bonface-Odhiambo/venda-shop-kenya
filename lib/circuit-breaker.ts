// lib/circuit-breaker.ts
import { getRedisClient, withRedis } from './redis';

export enum CircuitState {
  CLOSED = 'CLOSED',     // Normal operation
  OPEN = 'OPEN',         // Failing, reject requests
  HALF_OPEN = 'HALF_OPEN' // Testing if service recovered
}

export interface CircuitBreakerConfig {
  failureThreshold: number;    // Number of failures before opening
  successThreshold: number;    // Number of successes to close from half-open
  timeout: number;             // Time in ms before trying again (half-open)
  resetTimeout?: number;       // Time in ms to reset failure count
}

export interface CircuitBreakerState {
  state: CircuitState;
  failures: number;
  successes: number;
  nextAttempt: number;
}

const DEFAULT_CONFIG: CircuitBreakerConfig = {
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 30000, // 30 seconds
  resetTimeout: 60000, // 1 minute
};

/**
 * Circuit breaker implementation for external service calls
 */
export class CircuitBreaker {
  private name: string;
  private config: CircuitBreakerConfig;

  constructor(name: string, config: Partial<CircuitBreakerConfig> = {}) {
    this.name = name;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  private getKey(): string {
    return `circuit:${this.name}`;
  }

  /**
   * Get current circuit state
   */
  async getState(): Promise<CircuitBreakerState> {
    return withRedis(
      async (redis) => {
        const data = await redis.get(this.getKey());
        if (!data) {
          return {
            state: CircuitState.CLOSED,
            failures: 0,
            successes: 0,
            nextAttempt: 0,
          };
        }
        return JSON.parse(data as string);
      },
      async () => ({
        state: CircuitState.CLOSED,
        failures: 0,
        successes: 0,
        nextAttempt: 0,
      })
    );
  }

  /**
   * Update circuit state
   */
  private async setState(state: CircuitBreakerState): Promise<void> {
    await withRedis(
      async (redis) => {
        await redis.setex(
          this.getKey(),
          this.config.resetTimeout! / 1000,
          JSON.stringify(state)
        );
      },
      async () => {
        // No-op fallback
      }
    );
  }

  /**
   * Record a successful call
   */
  async recordSuccess(): Promise<void> {
    const state = await this.getState();

    if (state.state === CircuitState.HALF_OPEN) {
      const newSuccesses = state.successes + 1;
      
      if (newSuccesses >= this.config.successThreshold) {
        // Close the circuit
        await this.setState({
          state: CircuitState.CLOSED,
          failures: 0,
          successes: 0,
          nextAttempt: 0,
        });
      } else {
        await this.setState({
          ...state,
          successes: newSuccesses,
        });
      }
    } else if (state.state === CircuitState.CLOSED) {
      // Reset failure count on success
      await this.setState({
        state: CircuitState.CLOSED,
        failures: 0,
        successes: 0,
        nextAttempt: 0,
      });
    }
  }

  /**
   * Record a failed call
   */
  async recordFailure(): Promise<void> {
    const state = await this.getState();

    if (state.state === CircuitState.HALF_OPEN) {
      // Failure in half-open state, reopen circuit
      await this.setState({
        state: CircuitState.OPEN,
        failures: state.failures + 1,
        successes: 0,
        nextAttempt: Date.now() + this.config.timeout,
      });
    } else if (state.state === CircuitState.CLOSED) {
      const newFailures = state.failures + 1;

      if (newFailures >= this.config.failureThreshold) {
        // Open the circuit
        await this.setState({
          state: CircuitState.OPEN,
          failures: newFailures,
          successes: 0,
          nextAttempt: Date.now() + this.config.timeout,
        });
      } else {
        await this.setState({
          ...state,
          failures: newFailures,
        });
      }
    }
  }

  /**
   * Check if request should be allowed
   */
  async allowRequest(): Promise<boolean> {
    const state = await this.getState();

    if (state.state === CircuitState.CLOSED) {
      return true;
    }

    if (state.state === CircuitState.OPEN) {
      if (Date.now() >= state.nextAttempt) {
        // Transition to half-open
        await this.setState({
          ...state,
          state: CircuitState.HALF_OPEN,
          successes: 0,
        });
        return true;
      }
      return false;
    }

    // HALF_OPEN state
    return true;
  }

  /**
   * Execute a function with circuit breaker protection
   */
  async execute<T>(
    fn: () => Promise<T>,
    fallback?: () => Promise<T>
  ): Promise<T> {
    const allowed = await this.allowRequest();

    if (!allowed) {
      if (fallback) {
        return fallback();
      }
      throw new Error(`Circuit breaker is OPEN for ${this.name}`);
    }

    try {
      const result = await fn();
      await this.recordSuccess();
      return result;
    } catch (error) {
      await this.recordFailure();
      
      if (fallback) {
        return fallback();
      }
      
      throw error;
    }
  }

  /**
   * Manually reset the circuit breaker
   */
  async reset(): Promise<void> {
    await this.setState({
      state: CircuitState.CLOSED,
      failures: 0,
      successes: 0,
      nextAttempt: 0,
    });
  }
}

/**
 * Predefined circuit breakers for external services
 */
export const CircuitBreakers = {
  mpesa: new CircuitBreaker('mpesa', {
    failureThreshold: 5,
    successThreshold: 2,
    timeout: 30000, // 30s
  }),

  paystack: new CircuitBreaker('paystack', {
    failureThreshold: 5,
    successThreshold: 2,
    timeout: 30000,
  }),

  email: new CircuitBreaker('email', {
    failureThreshold: 10,
    successThreshold: 3,
    timeout: 60000, // 1 minute
  }),

  delivery: new CircuitBreaker('delivery', {
    failureThreshold: 5,
    successThreshold: 2,
    timeout: 60000,
  }),

  otp: new CircuitBreaker('otp', {
    failureThreshold: 3,
    successThreshold: 2,
    timeout: 30000,
  }),
};

/**
 * Wrapper for external API calls with timeout and circuit breaker
 */
export async function callExternalAPI<T>(
  name: string,
  fn: () => Promise<T>,
  options: {
    timeout?: number;
    fallback?: () => Promise<T>;
    circuitBreaker?: CircuitBreaker;
  } = {}
): Promise<T> {
  const {
    timeout = 10000,
    fallback,
    circuitBreaker = new CircuitBreaker(name),
  } = options;

  // Wrap with timeout
  const withTimeout = async (): Promise<T> => {
    return Promise.race([
      fn(),
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout calling ${name}`)), timeout)
      ),
    ]);
  };

  // Execute with circuit breaker
  return circuitBreaker.execute(withTimeout, fallback);
}
