import { useEffect, useState } from "react";
import { fetchProtectedReceiptBlobUrl } from "../src/services/api";

interface Props {
  receiptUrl: string;
  token: string;
  alt: string;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object") {
    const record = err as { status?: number; code?: string; message?: string };
    if (record.code && record.message) return `${record.code}: ${record.message}`;
    if (record.message) return record.message;
  }
  return fallback;
}

export function ProtectedReceiptImage({ receiptUrl, token, alt }: Props) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let currentUrl: string | null = null;

    setLoading(true);
    setError(null);

    fetchProtectedReceiptBlobUrl(receiptUrl, token)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        currentUrl = url;
        setBlobUrl(url);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(getErrorMessage(err, "Failed to load receipt image."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [receiptUrl, token]);

  if (loading) return <p>Loading receipt...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!blobUrl) return null;

  return (
    <img
      src={blobUrl}
      alt={alt}
      style={{ maxWidth: "320px", maxHeight: "240px", objectFit: "contain", borderRadius: 6 }}
    />
  );
}
