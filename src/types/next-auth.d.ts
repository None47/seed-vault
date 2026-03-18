import { Role, Status } from "@prisma/client";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      status: Status;
      phone: string;
      businessName?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: Role;
    status: Status;
    phone: string;
    businessName?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    status: Status;
    phone: string;
    businessName?: string | null;
  }
}
