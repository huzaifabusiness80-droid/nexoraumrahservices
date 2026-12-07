import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  AUTH_COOKIE_NAME,
  getCurrentAdmin,
  hashPassword,
  signToken,
  verifyPassword,
} from "@/lib/auth";

export async function PUT(req: NextRequest) {
  try {
    const currentAdmin = await getCurrentAdmin();
    if (!currentAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";

    if (!name) {
      return NextResponse.json({ error: "Admin name is required" }, { status: 400 });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    const adminRecord = await prisma.adminUser.findUnique({
      where: { id: currentAdmin.id },
    });

    if (!adminRecord) {
      return NextResponse.json({ error: "Admin account not found" }, { status: 404 });
    }

    const isEmailChanging = email !== adminRecord.email.toLowerCase().trim();
    const isPasswordChanging = newPassword.length > 0;

    if ((isEmailChanging || isPasswordChanging) && !currentPassword) {
      return NextResponse.json(
        { error: "Current password is required to change your email or password" },
        { status: 400 }
      );
    }

    if (currentPassword) {
      const isCurrentValid = await verifyPassword(currentPassword, adminRecord.password);
      if (!isCurrentValid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 400 }
        );
      }
    }

    if (isPasswordChanging && newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    if (isEmailChanging) {
      const existingWithEmail = await prisma.adminUser.findUnique({
        where: { email },
      });
      if (existingWithEmail && existingWithEmail.id !== adminRecord.id) {
        return NextResponse.json(
          { error: "Another admin account already uses this email" },
          { status: 400 }
        );
      }
    }

    const updateData: { name: string; email: string; password?: string } = {
      name,
      email,
    };

    if (isPasswordChanging) {
      updateData.password = await hashPassword(newPassword);
    }

    const updatedAdmin = await prisma.adminUser.update({
      where: { id: adminRecord.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    const token = signToken({
      id: updatedAdmin.id,
      email: updatedAdmin.email,
      name: updatedAdmin.name,
      role: updatedAdmin.role,
    });

    const response = NextResponse.json({
      success: true,
      message: "Admin account credentials updated successfully",
      user: updatedAdmin,
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Update admin account error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update admin account" },
      { status: 500 }
    );
  }
}
