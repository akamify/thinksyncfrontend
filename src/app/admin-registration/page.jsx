"use client";
import React from 'react';
import AdminRegistrationDetails from '../admin-registration/components/AdminRegistrationDetails';

export default function AdminRegistrationPage() {
  return (
    <div className="min-h-screen bg-[#FDFDFF] selection:bg-orange-100">
      <main>
        <AdminRegistrationDetails />
      </main>

      <footer className="py-10 text-center border-t border-slate-100">
        <p className="text-sm text-slate-400 font-medium">
          © {new Date().getFullYear()} Think Sync Space. All rights reserved.
        </p>
      </footer>
    </div>
  );
}