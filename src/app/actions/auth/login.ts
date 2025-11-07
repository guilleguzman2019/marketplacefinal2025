"use client"

import { signIn } from "next-auth/react"

export async function loginWithCredentials({
  email,
  password,
}: {
  email: string
  password: string
}) {
  const result = await signIn("credentials", {
    email,
    password,
    redirect: false,
  })

  console.log(result);

  return result
}

export async function loginWithGoogle(callbackUrl: string) {
  return await signIn("google", { callbackUrl })
}
