// "use client";

// import { useEffect, useRef, useState } from "react";
// import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
// import { db } from "../lib/firebase";
// import { useAuth } from "../components/AuthProvider";
// import LoginScreen from "../components/LoginScreen";
// import ResumeForm from "../components/ResumeForm";
// import ResumePreview from "../components/ResumePreview";
// import { DownloadIcon } from "../components/Icons";
// import { createDefaultResume, newSection } from "../lib/sectionTypes";
// import { pdfFileName } from "../lib/resumeUtils";
// const CONTACT_EMAIL = "gauarvawale1321@gmail.com";

// export default function Home() {
//   const { user, loading, signInWithGoogle, logout } = useAuth();

//   const [resume, setResume] = useState(createDefaultResume);
//   const [guest, setGuest] = useState(false);       // true after "Skip"
//   const [loaded, setLoaded] = useState(false);     // saved data finished loading
//   const [saveState, setSaveState] = useState("idle"); // idle | saving | saved | error
//   const [signingIn, setSigningIn] = useState(false);
//   const [authError, setAuthError] = useState("");
//   const [busy, setBusy] = useState(false);
//   const lastSaved = useRef("");                    // last JSON we know is in the database

//   /* ---------- Load saved resume when a user logs in ---------- */
//   useEffect(() => {
//     if (!user) return;
//     let cancelled = false;
//     setLoaded(false);

//     getDoc(doc(db, "users", user.uid))
//       .then((snap) => {
//         if (cancelled) return;
//         if (snap.exists() && snap.data().resume) {
//           const saved = snap.data().resume;
//           const defaults = createDefaultResume();
//           const merged = {
//             basics: { ...defaults.basics, ...saved.basics },
//             sections: saved.sections || defaults.sections,
//           };
//           setResume(merged);
//           lastSaved.current = JSON.stringify(merged);
//         } else {
//           lastSaved.current = ""; // first login: keep whatever is on screen
//         }
//         setLoaded(true);
//         setSaveState("idle");
//       })
//       .catch((err) => {
//         console.error("Load failed:", err);
//         if (!cancelled) setSaveState("error"); // loaded stays false, so we never overwrite
//       });

//     return () => { cancelled = true; };
//   }, [user]);

//   /* ---------- Auto-save (only when logged in) ---------- */
//   useEffect(() => {
//     if (!user || !loaded) return;
//     const json = JSON.stringify(resume);
//     if (json === lastSaved.current) return;

//     setSaveState("saving");
//     const timer = setTimeout(async () => {
//       try {
//         await setDoc(doc(db, "users", user.uid), {
//           resume,
//           updatedAt: serverTimestamp(),
//         });
//         lastSaved.current = json;
//         setSaveState("saved");
//       } catch (err) {
//         console.error("Save failed:", err);
//         setSaveState("error");
//       }
//     }, 1500);

//     return () => clearTimeout(timer);
//   }, [resume, user, loaded]);

//   /* ---------- Auth actions ---------- */
//   async function handleGoogle() {
//     setAuthError("");
//     setSigningIn(true);
//     try {
//       await signInWithGoogle();
//     } catch (err) {
//       console.error(err);
//       if (err.code === "auth/unauthorized-domain") {
//         setAuthError("This address is not allowed. Open the app at http://localhost:3000");
//       } else if (err.code !== "auth/popup-closed-by-user" && err.code !== "auth/cancelled-popup-request") {
//         setAuthError("Sign-in failed. Please try again.");
//       }
//     } finally {
//       setSigningIn(false);
//     }
//   }

//   async function handleLogout() {
//     await logout();
//     setResume(createDefaultResume()); // wipe the screen so nobody else sees it
//     setLoaded(false);
//     setSaveState("idle");
//     setGuest(false);
//     lastSaved.current = "";
//   }

//   /* ---------- Resume editing ---------- */
//   function setBasics(field, value) {
//     setResume((r) => ({ ...r, basics: { ...r.basics, [field]: value } }));
//   }
//   function updateSection(id, changes) {
//     setResume((r) => ({
//       ...r,
//       sections: r.sections.map((s) => (s.id === id ? { ...s, ...changes } : s)),
//     }));
//   }
//   function addSection(type, title) {
//     setResume((r) => ({ ...r, sections: [...r.sections, newSection(type, title)] }));
//   }
//   function removeSection(id) {
//     setResume((r) => ({ ...r, sections: r.sections.filter((s) => s.id !== id) }));
//   }
//   function moveSection(id, dir) {
//     setResume((r) => {
//       const arr = [...r.sections];
//       const i = arr.findIndex((s) => s.id === id);
//       const j = i + dir;
//       if (j < 0 || j >= arr.length) return r;
//       [arr[i], arr[j]] = [arr[j], arr[i]];
//       return { ...r, sections: arr };
//     });
//   }

//   /* ---------- PDF ---------- */
//   async function handleDownload() {
//     setBusy(true);
//     try {
//       const [{ pdf }, { default: ResumePDF }] = await Promise.all([
//         import("@react-pdf/renderer"),
//         import("../components/ResumePDF"),
//       ]);
//       const blob = await pdf(<ResumePDF resume={resume} />).toBlob();
//       const url = URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url;
//       a.download = pdfFileName(resume.basics);
//       document.body.appendChild(a);
//       a.click();
//       a.remove();
//       URL.revokeObjectURL(url);
//     } catch (err) {
//       console.error(err);
//       alert("Could not create the PDF. Open the browser console (F12) to see the error.");
//     } finally {
//       setBusy(false);
//     }
//   }

//   /* ---------- Screens ---------- */
//   if (loading) {
//     return <div className="splash"><div className="spinner" /></div>;
//   }

//   if (!user && !guest) {
//     return (
//       <LoginScreen
//         onGoogle={handleGoogle}
//         onSkip={() => setGuest(true)}
//         busy={signingIn}
//         error={authError}
//       />
//     );
//   }

//   const saveText = {
//     saving: "Saving…",
//     saved: "All changes saved",
//     error: "Could not save",
//     idle: loaded ? "All changes saved" : "Loading your resume…",
//   }[saveState];

//   return (
//     <>
//       <header className="topbar">
//         <div className="topbar-inner">
//           <div className="logo">R</div>
//           <div className="topbar-title">
//             <h1>Resume Builder</h1>
//             <p>Fill in the form. The preview updates as you type.</p>
//           </div>

//           <div className="topbar-right">
//             {user ? (
//               <>
//                 <span className={"save-pill " + saveState}>{saveText}</span>
//                 {user.photoURL && (
//                   <img className="avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" />
//                 )}
//                 <span className="user-name">{user.displayName || user.email}</span>
//                 <button className="btn btn-outline" onClick={handleLogout}>Sign out</button>
//               </>
//             ) : (
//               <button className="btn btn-primary" onClick={handleGoogle} disabled={signingIn}>
//                 Sign in to save
//               </button>
//             )}
//           </div>
//         </div>
//       </header>

//       {!user && (
//         <div className="guest-banner">
//           You are using the app as a guest. Your work is <b>not saved</b>. Sign in with Google to keep it.
//         </div>
//       )}

//       <main className="layout">
//         <ResumeForm
//           resume={resume}
//           setBasics={setBasics}
//           updateSection={updateSection}
//           addSection={addSection}
//           removeSection={removeSection}
//           moveSection={moveSection}
//         />
//         <div className="preview-col">
//           <p className="preview-label">Live preview</p>
//           <ResumePreview resume={resume} />
//         </div>
//       </main>

//       {/* <footer className="site-footer">
//         <p className="sf-brand">
//           Designed &amp; developed by <strong>Gaurav Awale</strong>
//           <span className="sf-dot">•</span>Pune, India
//         </p>
//         <p className="sf-meta">© 2025 &nbsp;|&nbsp; Version 2</p>
//         <p className="sf-help">
//           Have a question, feedback, or need a similar solution built? Drop a mail at{" "}
//           <a href="mailto:gauravawale1321@gmail.com">gauravawale1321@gmail.com</a>
//         </p>
//       </footer>

//       <footer className="bottombar">
//         <div className="bottombar-inner">
//           <p>Single-column, text-based PDF that applicant tracking systems can read.</p>
//           <button className="btn btn-primary btn-lg" onClick={handleDownload} disabled={busy}>
//             <DownloadIcon /> {busy ? "Creating PDF…" : "Download PDF"}
//           </button>
//         </div>
//       </footer> */}

//      <footer className="app-footer">
//         <p className="af-line">
//           <span className="af-badge">v3</span>
//           Designed &amp; developed by <strong>Gaurav Awale</strong>
//           <span className="af-dot">•</span>Pune, India
//         </p>
//         <p className="af-text">
//           For feedback, collaborations, or custom development inquiries, reach out at{" "}
//           <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
//         </p>
//       </footer>

//       <div className="action-bar">
//         <p className="ab-copy">
//           © {new Date().getFullYear()} Resume Builder v3 · Gaurav Awale
//         </p>
//         <button className="btn btn-primary" onClick={handleDownload} disabled={busy}>
//           <DownloadIcon /> {busy ? "Creating PDF…" : "Download PDF"}
//         </button>
//       </div>
//     </>
//   );
// }

"use client";

import { useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../components/AuthProvider";
import LoginScreen from "../components/LoginScreen";
import ResumeForm from "../components/ResumeForm";
import ResumePreview from "../components/ResumePreview";
import { DownloadIcon } from "../components/Icons";
import { createDefaultResume, newSection } from "../lib/sectionTypes";
import { pdfFileName } from "../lib/resumeUtils";
const CONTACT_EMAIL = "gauarvawale1321@gmail.com";

export default function Home() {
  const { user, loading, signInWithGoogle, logout } = useAuth();

  const [resume, setResume] = useState(createDefaultResume);
  const [guest, setGuest] = useState(false);       // true after "Skip"
  const [loaded, setLoaded] = useState(false);     // saved data finished loading
  const [saveState, setSaveState] = useState("idle"); // idle | saving | saved | error
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("edit");          // NEW: mobile Edit / Preview switch (UI only)
  const lastSaved = useRef("");                    // last JSON we know is in the database

  /* ---------- Load saved resume when a user logs in ---------- */
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoaded(false);

    getDoc(doc(db, "users", user.uid))
      .then((snap) => {
        if (cancelled) return;
        if (snap.exists() && snap.data().resume) {
          const saved = snap.data().resume;
          const defaults = createDefaultResume();
          const merged = {
            basics: { ...defaults.basics, ...saved.basics },
            sections: saved.sections || defaults.sections,
          };
          setResume(merged);
          lastSaved.current = JSON.stringify(merged);
        } else {
          lastSaved.current = ""; // first login: keep whatever is on screen
        }
        setLoaded(true);
        setSaveState("idle");
      })
      .catch((err) => {
        console.error("Load failed:", err);
        if (!cancelled) setSaveState("error"); // loaded stays false, so we never overwrite
      });

    return () => { cancelled = true; };
  }, [user]);

  /* ---------- Auto-save (only when logged in) ---------- */
  useEffect(() => {
    if (!user || !loaded) return;
    const json = JSON.stringify(resume);
    if (json === lastSaved.current) return;

    setSaveState("saving");
    const timer = setTimeout(async () => {
      try {
        await setDoc(doc(db, "users", user.uid), {
          resume,
          updatedAt: serverTimestamp(),
        });
        lastSaved.current = json;
        setSaveState("saved");
      } catch (err) {
        console.error("Save failed:", err);
        setSaveState("error");
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [resume, user, loaded]);

  /* ---------- Auth actions ---------- */
  async function handleGoogle() {
    setAuthError("");
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      if (err.code === "auth/unauthorized-domain") {
        setAuthError("This address is not allowed. Open the app at http://localhost:3000");
      } else if (err.code !== "auth/popup-closed-by-user" && err.code !== "auth/cancelled-popup-request") {
        setAuthError("Sign-in failed. Please try again.");
      }
    } finally {
      setSigningIn(false);
    }
  }

  async function handleLogout() {
    await logout();
    setResume(createDefaultResume()); // wipe the screen so nobody else sees it
    setLoaded(false);
    setSaveState("idle");
    setGuest(false);
    lastSaved.current = "";
  }

  /* ---------- Resume editing ---------- */
  function setBasics(field, value) {
    setResume((r) => ({ ...r, basics: { ...r.basics, [field]: value } }));
  }
  function updateSection(id, changes) {
    setResume((r) => ({
      ...r,
      sections: r.sections.map((s) => (s.id === id ? { ...s, ...changes } : s)),
    }));
  }
  function addSection(type, title) {
    setResume((r) => ({ ...r, sections: [...r.sections, newSection(type, title)] }));
  }
  function removeSection(id) {
    setResume((r) => ({ ...r, sections: r.sections.filter((s) => s.id !== id) }));
  }
  function moveSection(id, dir) {
    setResume((r) => {
      const arr = [...r.sections];
      const i = arr.findIndex((s) => s.id === id);
      const j = i + dir;
      if (j < 0 || j >= arr.length) return r;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...r, sections: arr };
    });
  }

  /* ---------- PDF ---------- */
  async function handleDownload() {
    setBusy(true);
    try {
      const [{ pdf }, { default: ResumePDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("../components/ResumePDF"),
      ]);
      const blob = await pdf(<ResumePDF resume={resume} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFileName(resume.basics);
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Could not create the PDF. Open the browser console (F12) to see the error.");
    } finally {
      setBusy(false);
    }
  }

  /* ---------- Screens ---------- */
  if (loading) {
    return <div className="splash"><div className="spinner" /></div>;
  }

  if (!user && !guest) {
    return (
      <LoginScreen
        onGoogle={handleGoogle}
        onSkip={() => setGuest(true)}
        busy={signingIn}
        error={authError}
      />
    );
  }

  const saveText = {
    saving: "Saving…",
    saved: "All changes saved",
    error: "Could not save",
    idle: loaded ? "All changes saved" : "Loading your resume…",
  }[saveState];

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="logo">R</div>
          <div className="topbar-title">
            <h1>Resume Builder</h1>
            <p>Fill in the form. The preview updates as you type.</p>
          </div>

          <div className="topbar-right">
            {user ? (
              <>
                <span className={"save-pill " + saveState}>{saveText}</span>
                {user.photoURL && (
                  <img className="avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" />
                )}
                <span className="user-name">{user.displayName || user.email}</span>
                <button className="btn btn-outline" onClick={handleLogout}>Sign out</button>
              </>
            ) : (
              <button className="btn btn-primary" onClick={handleGoogle} disabled={signingIn}>
                Sign in to save
              </button>
            )}
          </div>
        </div>
      </header>

      {!user && (
        <div className="guest-banner">
          You are using the app as a guest. Your work is <b>not saved</b>. Sign in with Google to keep it.
        </div>
      )}

      {/* NEW: only visible on screens <= 1000px (see globals.css) */}
      <div className="mobile-tabs">
        <button className={tab === "edit" ? "on" : ""} onClick={() => setTab("edit")}>Edit</button>
        <button className={tab === "preview" ? "on" : ""} onClick={() => setTab("preview")}>Preview</button>
      </div>

      <main className={"layout show-" + tab}>
        <ResumeForm
          resume={resume}
          setBasics={setBasics}
          updateSection={updateSection}
          addSection={addSection}
          removeSection={removeSection}
          moveSection={moveSection}
        />
        <div className="preview-col">
          <p className="preview-label">Live preview</p>
          <ResumePreview resume={resume} />
        </div>
      </main>

      {/* <footer className="site-footer">
        <p className="sf-brand">
          Designed &amp; developed by <strong>Gaurav Awale</strong>
          <span className="sf-dot">•</span>Pune, India
        </p>
        <p className="sf-meta">© 2025 &nbsp;|&nbsp; Version 2</p>
        <p className="sf-help">
          Have a question, feedback, or need a similar solution built? Drop a mail at{" "}
          <a href="mailto:gauravawale1321@gmail.com">gauravawale1321@gmail.com</a>
        </p>
      </footer>

      <footer className="bottombar">
        <div className="bottombar-inner">
          <p>Single-column, text-based PDF that applicant tracking systems can read.</p>
          <button className="btn btn-primary btn-lg" onClick={handleDownload} disabled={busy}>
            <DownloadIcon /> {busy ? "Creating PDF…" : "Download PDF"}
          </button>
        </div>
      </footer> */}

     <footer className="app-footer">
        <p className="af-line">
          <span className="af-badge">v3</span>
          Designed &amp; developed by <strong>Gaurav Awale</strong>
          <span className="af-dot">•</span>Pune, India
        </p>
        <p className="af-text">
          For feedback, collaborations, or custom development inquiries, reach out at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </footer>

      <div className="action-bar">
        <p className="ab-copy">
          © {new Date().getFullYear()} Resume Builder v3 · Gaurav Awale
        </p>
        <button className="btn btn-primary" onClick={handleDownload} disabled={busy}>
          <DownloadIcon /> {busy ? "Creating PDF…" : "Download PDF"}
        </button>
      </div>
    </>
  );
}
