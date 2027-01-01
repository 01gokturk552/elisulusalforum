"use client";

import type { ReactNode } from "react";
import {
  applicationDepartments,
  isApplicationDepartment,
  type ApplicationDepartmentId,
} from "@/lib/content-types";

export type ViewerApplication = {
  id: string;
  fullName: string;
  email: string;
  schoolOrWorkplace: string;
  department: ApplicationDepartmentId | null;
  departmentAnswers: Record<string, string>;
  motivation: string;
  status: "pending" | "reviewing" | "accepted" | "rejected";
};

const fallbackFieldLabels: Record<string, string> = {
  phone: "Telefon Numaranız",
  grade: "Sınıfınız",
  firstCommission: "1. Komisyon Tercihiniz",
  secondCommission: "2. Komisyon Tercihiniz",
  experience: "Deneyimleriniz",
  availability: "Görevleri Yerine Getirme Süreniz",
  sponsorship: "Sponsorluk Bilgisi",
  camera: "Kamera Markası ve Modeli",
  samplePhoto: "Örnek Fotoğraf",
  allergy: "Alerji Bilgisi",
  reference: "Referans",
  scenario: "Anlaşmazlık Senaryosu Yanıtı",
  specialty: "Uzmanlık Alanı",
  tools: "Kullandığınız Teknolojiler",
  participantCount: "Katılımcı Sayısı",
  extra: "Eklemek İstedikleriniz",
};

const statusLabels: Record<ViewerApplication["status"], string> = {
  pending: "Bekliyor",
  reviewing: "İnceleniyor",
  accepted: "Kabul Edildi",
  rejected: "Reddedildi",
};

function countWords(text: string) {
  return text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
}

function getFieldLabel(department: string | null, key: string): string {
  if (department && isApplicationDepartment(department)) {
    const found = applicationDepartments[department].fields.find(
      (f) => f.key === key,
    );
    if (found) return found.label;
  }
  return fallbackFieldLabels[key] ?? key;
}

function getDepartmentDisplayName(department: string | null): string {
  if (department && isApplicationDepartment(department)) {
    if (department === "IT") return "IT";
    return applicationDepartments[department].name;
  }
  return department || "Genel";
}

function QuestionCard({
  label,
  badge,
  fullWidth,
  children,
}: {
  label: string;
  badge?: string;
  fullWidth?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        gridColumn: fullWidth ? "1 / -1" : undefined,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: "12px 14px",
        background: "#ffffff",
        border: "1px solid var(--border)",
        borderRadius: 4,
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 8,
        }}
      >
        <span
          style={{
            fontSize: 11.5,
            fontWeight: 600,
            letterSpacing: "0.02em",
            color: "var(--muted)",
            lineHeight: 1.4,
          }}
        >
          {label}
        </span>
        {badge && (
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 600,
              color: "var(--muted-light)",
              whiteSpace: "nowrap",
            }}
          >
            {badge}
          </span>
        )}
      </div>
      <div
        style={{
          fontSize: 13.5,
          lineHeight: 1.6,
          color: "var(--ink)",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default function ApplicationResponseViewer({
  app,
  formattedDate,
  isExpanded,
  onToggleExpand,
  actions,
  rosterNode,
  paymentNode,
}: {
  app: ViewerApplication;
  formattedDate: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  actions: ReactNode;
  rosterNode?: ReactNode;
  paymentNode?: ReactNode;
}) {
  const answers = app.departmentAnswers ?? {};
  const answerEntries: Array<[string, string]> = Object.entries(answers).filter(
    (entry): entry is [string, string] =>
      entry[0] !== "participants" &&
      typeof entry[1] === "string" &&
      entry[1].trim().length > 0,
  );

  // Put phone and grade first alongside basic info, then remaining department answers
  const phone = answers.phone?.trim() ?? "";
  const grade = answers.grade?.trim() ?? "";
  const remainingAnswers = answerEntries.filter(
    ([key]) => key !== "phone" && key !== "grade",
  );

  const motivationWords = app.motivation ? countWords(app.motivation) : 0;

  return (
    <article
      style={{
        border: isExpanded ? "1px solid #0a0a0a" : "1px solid var(--border-strong)",
        borderTop: isExpanded ? "3px solid #0a0a0a" : "1px solid var(--border-strong)",
        borderRadius: 4,
        background: isExpanded ? "#fafafa" : "#ffffff",
        overflow: "hidden",
        transition: "border-color 150ms ease",
      }}
    >
      {/* Top summary row */}
      <div
        style={{
          padding: "14px 16px",
          background: "#ffffff",
          borderBottom: isExpanded ? "1px solid var(--border)" : "none",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 4,
            background: "transparent",
            border: "none",
            padding: 0,
            textAlign: "left",
            cursor: "pointer",
            flex: "1 1 240px",
            minWidth: 0,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <strong style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)" }}>
              {app.fullName}
            </strong>
            <span className="tag">{getDepartmentDisplayName(app.department)}</span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "2px 8px",
                fontSize: 10.5,
                fontWeight: 600,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                borderRadius: 2,
                border: "1px solid #0a0a0a",
                background:
                  app.status === "accepted"
                    ? "#0a0a0a"
                    : app.status === "rejected"
                      ? "#f5f5f5"
                      : "#ffffff",
                color:
                  app.status === "accepted"
                    ? "#ffffff"
                    : app.status === "rejected"
                      ? "#737373"
                      : "#0a0a0a",
              }}
            >
              {statusLabels[app.status]}
            </span>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
            {app.email} · {app.schoolOrWorkplace} · {formattedDate}
          </span>
        </button>

        <div className="admin-record-actions" style={{ alignItems: "center" }}>
          <button
            type="button"
            className={`btn btn-sm ${isExpanded ? "btn-primary" : "btn-secondary"}`}
            onClick={onToggleExpand}
          >
            {isExpanded ? "Yanıtı Kapat" : "Yanıtı Oku"}
          </button>
          {actions}
        </div>
      </div>

      {/* Expanded Google Forms-style response body */}
      {isExpanded && (
        <div
          style={{
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {/* Section 1: Temel Bilgiler */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--muted)",
              }}
            >
              Kişisel Bilgiler
            </span>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 10,
              }}
            >
              <QuestionCard label="Ad Soyad">{app.fullName}</QuestionCard>
              <QuestionCard label="E-posta Adresi">
                <a
                  href={`mailto:${app.email}`}
                  style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}
                >
                  {app.email}
                </a>
              </QuestionCard>
              {phone && (
                <QuestionCard label="Telefon Numarası">
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}
                  >
                    {phone}
                  </a>
                </QuestionCard>
              )}
              {grade && <QuestionCard label="Sınıf">{grade}</QuestionCard>}
              <QuestionCard label="Okul / Kurum" fullWidth={!phone && !grade}>
                {app.schoolOrWorkplace}
              </QuestionCard>
            </div>
          </div>

          {/* Section 2: Motivasyon & Form Yanıtları */}
          {(app.motivation || remainingAnswers.length > 0) && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--muted)",
                }}
              >
                Form Yanıtları
              </span>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 10,
                }}
              >
                {app.motivation && (
                  <QuestionCard
                    label="Motivasyon Yanıtı"
                    badge={`${motivationWords} kelime`}
                    fullWidth
                  >
                    {app.motivation}
                  </QuestionCard>
                )}

                {remainingAnswers.map(([key, value]) => {
                  const isLong =
                    value.length > 90 ||
                    value.includes("\n") ||
                    ["experience", "extra", "sponsorship", "scenario", "tools", "allergy"].includes(key);
                  const isPhoto = key === "samplePhoto";
                  const isUrl = /^https?:\/\//i.test(value.trim());

                  return (
                    <QuestionCard
                      key={key}
                      label={getFieldLabel(app.department, key)}
                      fullWidth={isLong || isPhoto}
                    >
                      {isPhoto && isUrl ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={value.trim()}
                            alt="Örnek fotoğraf"
                            style={{
                              maxWidth: 320,
                              maxHeight: 240,
                              objectFit: "contain",
                              border: "1px solid var(--border)",
                              background: "#f5f5f5",
                            }}
                          />
                          <a
                            href={value.trim()}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              fontSize: 12.5,
                              color: "var(--ink)",
                              textDecoration: "underline",
                              textUnderlineOffset: 3,
                            }}
                          >
                            Fotoğrafı tam boyutta aç ↗
                          </a>
                        </div>
                      ) : isUrl ? (
                        <a
                          href={value.trim()}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            color: "var(--ink)",
                            textDecoration: "underline",
                            textUnderlineOffset: 3,
                          }}
                        >
                          {value.trim()} ↗
                        </a>
                      ) : (
                        value
                      )}
                    </QuestionCard>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Delegation Roster */}
          {rosterNode}

          {/* Optional Payment Bar */}
          {paymentNode && (
            <div
              style={{
                paddingTop: 12,
                borderTop: "1px solid var(--border)",
              }}
            >
              {paymentNode}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
