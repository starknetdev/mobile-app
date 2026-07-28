import { useMemo } from "react"
import * as Linking from "expo-linking"
import type { QRCodeData, Query, Service } from "@zkpassport/utils"
import { NullifierType } from "@zkpassport/utils"

/** QRCodeData plus `returnBehavior`, parsed from the `rb` query param. The
 * field can move into @zkpassport/utils' QRCodeData once released; the local
 * extension keeps this change self-contained. */
export type ParsedQRCodeData = QRCodeData & { returnBehavior?: "url" | "back" | null }

const parseUrl = (url: string): ParsedQRCodeData => {
  const { queryParams } = Linking.parse(url)

  const queryBase64 = queryParams?.c as string
  const query: Query | null = queryBase64 ? JSON.parse(atob(queryBase64)) : null
  const topic = (queryParams?.t as string) ?? null
  const pubkey = (queryParams?.p as string) ?? null
  const domain = (queryParams?.d as string) ?? null
  const serviceBase64 = queryParams?.s as string
  const service: Service | null = serviceBase64 ? JSON.parse(atob(serviceBase64)) : null
  const mode = (queryParams?.m as "fast" | "compressed") ?? "fast"
  const sdkVersion = ((queryParams?.v as string) ?? null) as string | null
  const timestamp = queryParams?.dt as string | undefined
  const devMode = !!(queryParams?.dev as string) && (queryParams?.dev as string) === "1"
  const nt = queryParams?.nt as string | undefined
  const uniqueIdentifierType: NullifierType | null =
    nt != null ? (Number(nt) as NullifierType) : null
  const oprfKeyId = (queryParams?.oprf_k as string) ?? null
  const returnDeepLink = (queryParams?.r as string) ?? null
  // "back" = don't open a URL on completion; guide the user back to the app
  // they came from (webview / non-default-browser flows).
  const returnBehavior = (queryParams?.rb as string) === "back" ? ("back" as const) : null

  return {
    query,
    topic,
    pubkey,
    domain,
    service,
    mode,
    sdkVersion,
    timestamp: timestamp ? Number(timestamp) : null,
    devMode,
    uniqueIdentifierType,
    oprfKeyId,
    returnDeepLink,
    returnBehavior,
  }
}

// This is now a simple hook, all the logic for version checking and navigation should be handled by the consuming component.
export function useParseDeepLinkParams(): ParsedQRCodeData | null {
  const url = Linking.useLinkingURL()
  return useMemo(() => (url ? parseUrl(url) : null), [url])
}
