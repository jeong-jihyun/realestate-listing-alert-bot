"use client";
import { useEffect } from "react";
import { sync } from "@/lib/store";
export function Sync() { useEffect(() => { void sync(); }, []); return null; }
