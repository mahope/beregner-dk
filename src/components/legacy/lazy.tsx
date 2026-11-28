"use client";

// Frozen pre-redesign calculators for the non-Danish site (beraknare.se).
// The dynamic() calls live in a client module on purpose: from a server page,
// Next ships a dynamic() target with the page, so the Danish pages loaded
// these chunks too. Here they are real lazy chunks, fetched only where the
// non-Danish branch renders them (and still server-rendered there).
import dynamic from "next/dynamic";

export const LegacyDatoBeregner = dynamic(() => import("./DatoBeregner"));
export const LegacyBMIBeregner = dynamic(() => import("./BMIBeregner"));
export const LegacyTidsBeregner = dynamic(() => import("./TidsBeregner"));
export const LegacyPlusTidBeregner = dynamic(() => import("./PlusTidBeregner"));

// The frozen InputField. InputField switches to it on non-Danish pages, so it
// is a lazy chunk too and Danish pages never load it.
export const LegacyInputField = dynamic(() => import("./InputField"));
