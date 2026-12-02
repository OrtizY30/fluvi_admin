import ThemeContainer from "@/components/theme/ThemeContainer";
import { PageContainer } from "@/components/ui/fluvi";
import { verifySession } from "@/src/auth/dal";
import getToken from "@/src/auth/token";
import { ThemeApiResponseSchema } from "@/src/schemas";
import React from "react";
import { API_URL } from "@/src/config/site";

async function getTheme() {
  const token = await getToken();
  const url = `${API_URL}/theme`;

  const req = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const json = await req.json();
  const theme = ThemeApiResponseSchema.parse(json);
  return theme;
}
export default async function ThemePage() {
  const { business } = await verifySession();
  const parsedTheme = ThemeApiResponseSchema.safeParse(business?.theme);
  const theme = parsedTheme.success ? parsedTheme.data : await getTheme();

  return (
    <div className="min-h-full flex-1 bg-surface-page">
      <PageContainer>
        <ThemeContainer theme={theme} />
      </PageContainer>
    </div>
  );
}
