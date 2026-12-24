"use client";

import Button from "@/components/Button/primary";
import { signIn } from "next-auth/react";
import React from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faGoogle } from "@fortawesome/free-brands-svg-icons";

export default function GoogleLoginButton() {
  const handleGoogle = async () => {
    await signIn("google", { redirectTo: "/dashboard" });
  }

  return <Button variant="secondary" onClick={handleGoogle} label={<>Google <FontAwesomeIcon className="ml-2 w-4 h-4" fixedWidth icon={faGoogle} /></>} />
}