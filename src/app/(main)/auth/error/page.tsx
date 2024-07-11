"use client"

import { useSearchParams } from "next/navigation"
import { useLayoutEffect } from "react"
import { useTranslation } from "react-i18next"
import { Flexbox } from 'react-layout-kit';
import { Button } from 'antd';
import Link from "next/link"

enum Error {
  AccessDenied = "AccessDenied",
  Configuration = "Configuration",
  Default = "default",
  Verification = "Verification",
}

const errorMap = {
  [Error.Configuration]: (
    <p>
      There was a problem with the server configuration. Please contact us if this
      error persists. Unique error code:{" "}
      <code className="text-xs bg-slate-100 p-1 rounded-sm">Configuration</code>
    </p>
  ),
  [Error.AccessDenied]: (
    <p>
      You do not have permission to access this page. Please contact support for more information.
      Unique error code:{" "}
      <code className="text-xs bg-slate-100 p-1 rounded-sm">AccessDenied</code>
    </p>
  ),
  [Error.Verification]: (
    <p>
      The verification link is no longer valid. It may have been used already or it may have expired.
      Please try signing in again. Unique error code:{" "}
      <code className="text-xs bg-slate-100 p-1 rounded-sm">Verification</code>
    </p>
  ),
  [Error.Default]: (
    <p>
      An unexpected error occurred. Please contact us if this error persists.
      Unique error code:{" "}
      <code className="text-xs bg-slate-100 p-1 rounded-sm">Unknown</code>
    </p>
  ),
}

const AuthErrorPage = (() => {
  const { t } = useTranslation("error")

  const search = useSearchParams()
  const errorType = search.get("error") as Error || Error.Default

  useLayoutEffect(() => {
    // Capture the error, e.g., using Sentry
    console.error(errorType)
  }, [errorType])

  return (
    <Flexbox align="center" justify="center" style={{ minHeight: "100%", width: "100%" }}>
      <h1
        style={{
          filter: "blur(8px)",
          fontSize: "min(16.67vw, 25vw)",
          fontWeight: 900,
          margin: 0,
          opacity: 0.12,
          position: "absolute",
          zIndex: 0,
        }}
      >
        ERROR
      </h1>
      <span aria-label="confused face" role="img" style={{ fontSize: 64 }}>
        🤧
      </span>
      <h2 style={{ fontWeight: "bold", marginTop: "1em", textAlign: "center" }}>
        {t("error.title")}
      </h2>
      <div style={{ marginBottom: "2em", textAlign: "center" }}>
        {errorMap[errorType]}
      </div>
      <Flexbox gap={12} horizontal style={{ marginBottom: "1em" }}>
        <Link href="/welcome">
          <Button type="primary">{t("error.backHome")}</Button>
        </Link>
      </Flexbox>
    </Flexbox>
  )
})

export default AuthErrorPage
