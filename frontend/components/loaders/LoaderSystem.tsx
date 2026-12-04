"use client";

import { Suspense } from "react";
import InitialLoader from "./InitialLoader";
import RefreshLoader from "./RefreshLoader";

export default function LoaderSystem() {
    return (
        <>
            <InitialLoader />
        </>
    );
}
