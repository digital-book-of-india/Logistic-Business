"use client";

import React from "react";
import Image from "next/image";

export function BrandLogo() {
    return (
        <Image
            src="/assets/pincode-partner-logo-new.webp"
            alt="Pincode Partner"
            width={800}
            height={170}
            priority
            unoptimized
            className="h-9 w-auto sm:h-11 lg:h-10 xl:h-12"
        />
    );
}
