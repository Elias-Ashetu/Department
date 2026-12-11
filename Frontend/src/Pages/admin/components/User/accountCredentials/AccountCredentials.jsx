
import { useState } from "react";
import { jsPDF } from "jspdf";

import {
  User,
  IdCard,
  Mail,
  AtSign,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  Copy,
  Check,
  Printer,
  FileDown,
  AlertCircle,
} from "lucide-react";

import styles from "./AccountCredentials.module.css";

const formatRole = (role) => {
  const roles = {
    ADMIN: "Administrator",
    DEAN: "Dean",
    COORDINATOR: "Coordinator",
    DEPARTMENT_HEAD: "Department Head",
    SCIENTIFIC_DIRECTOR: "Scientific Directorate",
  };

  return roles[role] || role || "-";
};

const escapeHtml = (value) =>
  String(value ?? "-").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

function AccountCredentials({
  account = {},
  password,
  title = "Account Credentials",
  description = "Copy and securely share these credentials with the user.",
  showHeading = true,
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const profile = account.employeeProfile || {};

  const credentials = [
    { label: "Full Name", value: account.name, icon: User },
    {
      label: "Employee ID",
      value: account.employeeId || profile.employeeId,
      icon: IdCard,
    },
    { label: "Email", value: account.email, icon: Mail },
    { label: "Username", value: account.username, icon: AtSign },
    {
      label: "Role",
      value: formatRole(account.role),
      icon: ShieldCheck,
    },
    {
      label: "Account Status",
      value: account.isActive ? "Active" : "Inactive",
      icon: CheckCircle2,
    },
    {
      label: "Temporary Password",
      value: password || account.temporaryPassword,
      icon: KeyRound,
    },
  ].filter(
    ({ value }) =>
      value !== undefined && value !== null && value !== ""
  );

  const credentialText = credentials
    .map(({ label, value }) => `${label}: ${value}`)
    .join("\n");

  // COPY CREDENTIALS
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(credentialText);
      setCopied(true);
      setError("");
    } catch {
      setCopied(false);
      setError("Unable to copy credentials. Please copy them manually.");
    }
  };

  // PRINT CREDENTIALS
  const handlePrint = () => {
    setError("");

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setError("Please allow pop-ups in your browser to print credentials.");
      return;
    }

    const rows = credentials
      .map(
        ({ label, value }) => `
          <tr>
            <th>${escapeHtml(label)}</th>
            <td>${escapeHtml(value)}</td>
          </tr>
        `
      )
      .join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Wollega University - Account Credentials</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              color: #172b3a;
              padding: 35px;
            }

            h1 {
              margin-bottom: 5px;
              color: #0d2b3a;
            }

            h2 {
              margin-top: 0;
              font-size: 17px;
              font-weight: normal;
            }

            .notice {
              margin: 20px 0;
              color: #64748b;
              font-size: 12px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 25px;
            }

            th, td {
              padding: 12px;
              border: 1px solid #e2e8f0;
              text-align: left;
              overflow-wrap: anywhere;
            }

            th {
              width: 35%;
              background: #f4f7f9;
            }

            .footer {
              margin-top: 30px;
              font-size: 12px;
              line-height: 1.5;
            }

            @media print {
              body {
                padding: 10px;
              }
            }
          </style>
        </head>

        <body>
          <h1>Wollega University</h1>
          <h2>${escapeHtml(title)}</h2>

          <p class="notice">
            Confidential - For authorized account distribution only
          </p>

          <table>${rows}</table>

          <p class="footer">
            The user must change the temporary password at their next login.
          </p>

          <script>
            window.onload = function () {
              window.print();
            };
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  // DOWNLOAD PDF
  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF();

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("Wollega University", 20, 25);

      doc.setFontSize(14);
      doc.text(title, 20, 36);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(
        "Confidential - For authorized account distribution only",
        20,
        44
      );

      let y = 60;

      credentials.forEach(({ label, value }) => {
        const valueLines = doc.splitTextToSize(String(value), 115);

        if (y + Math.max(valueLines.length * 6, 10) > 270) {
          doc.addPage();
          y = 25;
        }

        doc.setFont("helvetica", "bold");
        doc.text(`${label}:`, 20, y);

        doc.setFont("helvetica", "normal");
        doc.text(valueLines, 70, y);

        y += Math.max(valueLines.length * 6, 10);
      });

      if (y > 270) {
        doc.addPage();
        y = 25;
      }

      doc.setFontSize(9);
      doc.text(
        "The user must change the temporary password at their next login.",
        20,
        y + 8
      );

      const filename = `${
        account.username || account.name || "user"
      }_credentials.pdf`.replace(/[^a-z0-9_-]/gi, "_");

      doc.save(filename);
      setError("");
    } catch {
      setError("Unable to generate the PDF. Please try again.");
    }
  };

  return (
    <div className={styles.container}>
      {showHeading && (
        <div className={styles.heading}>
          <div className={styles.headingIcon}>
            <KeyRound size={19} />
          </div>

          <div>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
          </div>
        </div>
      )}

      <div className={styles.details}>
        {credentials.map(({ label, value, icon: Icon }) => (
          <div className={styles.detailRow} key={label}>
            <span className={styles.detailLabel}>
              <Icon size={16} />
              {label}
            </span>

            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.copyButton}
          onClick={handleCopy}
          disabled={credentials.length === 0}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? "Copied All Credentials" : "Copy All Information"}
        </button>

        <button
          type="button"
          className={styles.printButton}
          onClick={handlePrint}
          disabled={credentials.length === 0}
        >
          <Printer size={16} />
          Print Credentials
        </button>

        <button
          type="button"
          className={styles.pdfButton}
          onClick={handleDownloadPDF}
          disabled={credentials.length === 0}
        >
          <FileDown size={16} />
          Download PDF
        </button>
      </div>

      {error && (
        <div className={styles.errorMessage} role="alert">
          <AlertCircle size={16} />
          {error}
        </div>
      )}
    </div>
  );
}

export default AccountCredentials;
