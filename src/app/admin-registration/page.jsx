"use client";

import React from "react";
import AdminRegistrationDetails from "../admin-registration/components/AdminRegistrationDetails";

export default function AdminRegistrationPage() {
  return (
    <div className="min-h-screen bg-[#FDFDFF] selection:bg-orange-100">
      <main>
        <AdminRegistrationDetails />
      </main>

      <footer className="border-t border-slate-100 py-10 text-center">
        <p className="text-sm font-medium text-slate-400">
          Copyright {new Date().getFullYear()} Think Sync Space. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
