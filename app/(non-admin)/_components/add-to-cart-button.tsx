"use client";

import { ClientOnly } from "@/components/client-only";
import { Button } from "@/components/ui/button";
import { Loader2Icon, MinusIcon, PlusIcon, ShoppingCart } from "lucide-react";
import { Item, useCart } from "react-use-cart";

type Props = {
  item: Item;
  minOrderAmountWholeSale: number;
};

function AddToCartButton({ item, minOrderAmountWholeSale }: Props) {
  const { addItem, updateItemQuantity, getItem, inCart, items } = useCart();
  const itemInCart = getItem(item.id);

  const minItemQuantity = Math.ceil(minOrderAmountWholeSale / item.price);

  return itemInCart ? (
    <ClientOnly fallBack={null}>
      <div className="flex w-full gap-2 items-center justify-between">
        <Button
          onClick={() => {
            console.log({
              itemId: item.id,
              currentQuantity: itemInCart.quantity,
              minItemQuantity,
            });

            const canRemoveAndRemainHigherThanMin =
              itemInCart.quantity > minItemQuantity;

            if (canRemoveAndRemainHigherThanMin) {
              updateItemQuantity(item.id, itemInCart.quantity - 1);
            }
            if (itemInCart.quantity <= minItemQuantity) {
              // If we reach the minimum quantity, remove the item
              updateItemQuantity(item.id, 0);
            }
          }}
          className="font-bold py-2 px-3 rounded-xl transition-all duration-300 flex items-center justify-center hover:scale-110"
          style={{
            background: 'var(--gradient-primary)',
            color: 'white'
          }}
        >
          <MinusIcon className="w-4 h-4" />
        </Button>
        <span className="font-black text-lg gradient-text">{itemInCart.quantity}</span>
        <Button
          onClick={() => addItem(item)}
          className="font-bold py-2 px-3 rounded-xl transition-all duration-300 flex items-center justify-center hover:scale-110"
          style={{
            background: 'var(--gradient-primary)',
            color: 'white'
          }}
        >
          <PlusIcon className="w-4 h-4" />
        </Button>
      </div>
    </ClientOnly>
  ) : (
    <ClientOnly>
      <Button
        onClick={() => {
          console.log({
            id: item.id,
            price: item.price,
            name: item.name,
            quantity: minItemQuantity,
          });
          addItem(
            {
              id: item.id,
              price: item.price,
              name: item.name,
              image: item.image,
              description: item.description,
              minItemQuantity,
            },
            minItemQuantity
          );
        }}
        className="w-full font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 group relative overflow-hidden text-white hover:scale-[1.02]"
        style={{
          background: 'var(--gradient-primary)',
          boxShadow: '0 4px 12px rgba(0, 230, 118, 0.3)',
          transition: 'background 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#000000';
          e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'var(--gradient-primary)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 230, 118, 0.3)';
        }}
      >
        <ShoppingCart className="w-4 h-4 transition-transform group-hover:scale-110 relative z-10" />
        <span className="relative z-10">ADD TO CART</span>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
      </Button>
    </ClientOnly>
  );
}

function AddToCartButtonLoading() {
  return (
    <Button
      disabled
      className="w-full font-semibold py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 group"
    >
      <Loader2Icon className="w-4 h-4 transition-transform group-hover:scale-110 animate-spin" />
      ADD TO CART
    </Button>
  );
}

export { AddToCartButton, AddToCartButtonLoading };
