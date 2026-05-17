import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";

import { headers } from "next/headers";

import { prisma } from "@/lib/prisma";

import { z } from "zod";



const dealRequestSchema = z.object({

  message: z.string().min(10, "Message must be at least 10 characters").max(1000, "Message must not exceed 1000 characters"),

});



export async function POST(request: NextRequest) {

  try {

    // Get session

    const session = await auth.api.getSession({

      headers: await headers(),

    });



    if (!session?.user) {

      return NextResponse.json(

        { error: "Unauthorized" },

        { status: 401 }

      );

    }



    // Parse and validate request body

    const body = await request.json();

    const validation = dealRequestSchema.safeParse(body);



    if (!validation.success) {

      return NextResponse.json(

        { error: validation.error.issues[0].message },

        { status: 400 }

      );

    }



    const { message } = validation.data;



    // Create deal request

    const dealRequest = await prisma.dealRequest.create({

      data: {

        id: `deal_${Date.now()}_${Math.random().toString(36).substring(7)}`,

        userId: session.user.id,

        message,

        createdAt: new Date(),

        updatedAt: new Date(),

      },

      include: {

        user: {

          select: {

            id: true,

            name: true,

            email: true,

          },

        },

      },

    });



    return NextResponse.json({

      success: true,

      dealRequest: {

        id: dealRequest.id,

        message: dealRequest.message,

        createdAt: dealRequest.createdAt,

        user: dealRequest.user,

      },

    });

  } catch (error) {

    console.error("Error creating deal request:", error);

    return NextResponse.json(

      { error: "Failed to create deal request" },

      { status: 500 }

    );

  }

}



export async function GET(request: NextRequest) {

  try {

    // Get session

    const session = await auth.api.getSession({

      headers: await headers(),

    });



    if (!session?.user) {

      return NextResponse.json(

        { error: "Unauthorized" },

        { status: 401 }

      );

    }



    // Get user's deal requests

    const dealRequests = await prisma.dealRequest.findMany({

      where: {

        userId: session.user.id,

      },

      orderBy: {

        createdAt: "desc",

      },

      include: {

        user: {

          select: {

            id: true,

            name: true,

            email: true,

          },

        },

      },

    });



    return NextResponse.json({

      dealRequests,

    });

  } catch (error) {

    console.error("Error fetching deal requests:", error);

    return NextResponse.json(

      { error: "Failed to fetch deal requests" },

      { status: 500 }

    );

  }

}

