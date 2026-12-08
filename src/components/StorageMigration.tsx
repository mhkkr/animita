"use client";

import { useEffect } from "react";

import { migrateLocalStorage } from "~/libs/migrateStorage";

export default function StorageMigration() {
  useEffect(() => {
    migrateLocalStorage();

    // next-pwa 廃止前に登録された Service Worker を解除する
    navigator.serviceWorker?.getRegistrations().then((registrations) => {
      for (const registration of registrations) void registration.unregister();
    }).catch(() => {});
  }, []);

  return null;
}
