import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import L from "leaflet";
import { Geolocation } from "@capacitor/geolocation";

// Keep Leaflet available to the original map code, which uses the browser global.
if (typeof window !== "undefined") window.L = L;



    const STORAGE_KEY = "classpulse_sem1_secL_v2";
    const ADMIN_PIN = "1234";

    const TAB_ORDER = ["student", "grid", "map", "teacher", "admin"];
    const TAB_META = [
      { id: "student", label: "Student Live" },
      { id: "grid", label: "Weekly Grid" },
      { id: "map", label: "Campus Map" },
      { id: "teacher", label: "Teacher Check-In" },
      { id: "admin", label: "Admin Setup" },
    ];

    // Sir M. Visvesvaraya Institute of Technology (Sir MVIT), Bengaluru
    const SIR_MVIT_CENTER = {
      name: "Sir M. Visvesvaraya Institute of Technology (Sir MVIT)",
      lat: 13.1510,
      lng: 77.6094,
      zoom: 17,
    };

    const CAMPUS_LOCATIONS = [
      {
        id: "science-block",
        name: "Science Block",
        roomLabel: "Room B204",
        shortCode: "B204",
        description: "First-Year CSE Lecture Halls & Sem I - Sec L Home Classroom",
        lat: 13.1510,
        lng: 77.6094,
        color: "#1d4ed8",
      },
      {
        id: "main-mech-block",
        name: "Main / Mechanical Block",
        roomLabel: "Room M202",
        shortCode: "M202",
        description: "CAED Drawing Hall (Tue 09:00–10:50) & Mechanical Engineering",
        lat: 13.1503,
        lng: 77.6087,
        color: "#475569",
      },
      {
        id: "new-block-labs",
        name: "New Block / Labs",
        roomLabel: "Room NB413",
        shortCode: "NB413",
        description: "Program-Specific Course Lab & Quantum Physics Lab (Batch L1 / L2)",
        lat: 13.1517,
        lng: 77.6101,
        color: "#0369a1",
      },
      {
        id: "library",
        name: "Library",
        roomLabel: "Central Library",
        shortCode: "LIB",
        description: "Sir MVIT Central Library & Digital Reference Wing",
        lat: 13.1507,
        lng: 77.6103,
        color: "#4338ca",
      },
    ];

    const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    const TIME_SLOTS = [
      "09:00 AM - 09:55 AM",
      "09:55 AM - 10:50 AM",
      "11:00 AM - 11:55 AM",
      "12:40 PM - 01:35 PM",
      "01:35 PM - 02:30 PM",
      "02:30 PM - 03:25 PM",
      "03:25 PM - 04:20 PM",
    ];

    const COURSE_CATALOG = [
      {
        code: "1BMATS101",
        title: "Calculus and Linear Algebra",
        faculty: "Mr. Srinivas K",
        defaultRoom: "B204",
      },
      {
        code: "1BPHYS102",
        title: "Quantum Physics and Applications",
        faculty: "Ms. Likhitha N",
        defaultRoom: "B204",
      },
      {
        code: "1BCEDS103",
        title: "CAED for CSE stream",
        faculty: "Dr. G. Balakumar, Mr. Abhiram A, & Mr. Chandrashekar B",
        defaultRoom: "B204 / M202 (Tue 09:00–10:50)",
      },
      {
        code: "ESCI (1Bxxx105)",
        title: "Engineering Science Courses-I",
        faculty: "CSE / Engg. Science Faculty",
        defaultRoom: "B204",
      },
      {
        code: "PSC (1Bxxx105)",
        title: "Program-Specific Course",
        faculty: "Mr. Shreyas",
        defaultRoom: "B204",
      },
      {
        code: "PSC LAB-L1 / L2",
        title: "Program-Specific Course Lab (Batch L1 / L2)",
        faculty: "Mr. Shreyas",
        defaultRoom: "NB413",
      },
      {
        code: "PHY LAB-L1 / L2",
        title: "Quantum Physics Lab (Batch L1 / L2)",
        faculty: "Ms. Likhitha N",
        defaultRoom: "NB413",
      },
      {
        code: "1BSKS106",
        title: "Soft Skills",
        faculty: "Ms. Sheethal C",
        defaultRoom: "B204",
      },
      {
        code: "IDT LAB (1BIDTL158)",
        title: "IDT Lab",
        faculty: "Ms. Shivarajini",
        defaultRoom: "B204",
      },
      {
        code: "1BKSK109 / 1BKBK109",
        title: "Samskrutika Kannada / Balake Kannada",
        faculty: "Mr. Ramkumar S, & Dr. Majuladevi M",
        defaultRoom: "B204",
      },
      {
        code: "LG",
        title: "Local Guardian / Mentoring",
        faculty: "Section Mentor",
        defaultRoom: "B204",
      },
      {
        code: "LIB",
        title: "Library",
        faculty: "Library Staff",
        defaultRoom: "Central Library",
      },
      {
        code: "FORUM / CLUB ACTIVITIES",
        title: "Forum / Club Activities",
        faculty: "Student Forum Coordinators",
        defaultRoom: "B204 / Seminar Hall",
      },
    ];

    const DEFAULT_SECTIONS = [
      {
        name: "Sem I - Sec L (CSE)",
        branch: "CSE",
        defaultRoom: "B204",
        block: "Science Block",
      },
    ];

    const DEFAULT_CLASSES = [
      // MONDAY
      {
        id: "mon-1",
        section: "Sem I - Sec L (CSE)",
        day: "Monday",
        time: "09:00 AM - 09:55 AM",
        code: "1BMATS101",
        subject: "Calculus and Linear Algebra",
        teacher: "Mr. Srinivas K",
        room: "B204",
        checkedIn: true,
        lat: 13.1510,
        lng: 77.6094,
        gpsSource: "simulated",
        gps: "13.1510° N, 77.6094° E (Science Block · B204)",
        updatedAt: "08:56 AM",
      },
      {
        id: "mon-2",
        section: "Sem I - Sec L (CSE)",
        day: "Monday",
        time: "09:55 AM - 10:50 AM",
        code: "1BPHYS102",
        subject: "Quantum Physics and Applications",
        teacher: "Ms. Likhitha N",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "mon-3",
        section: "Sem I - Sec L (CSE)",
        day: "Monday",
        time: "11:00 AM - 11:55 AM",
        code: "ESCI (1Bxxx105)",
        subject: "Engineering Science Courses-I",
        teacher: "CSE / Engg. Science Faculty",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "mon-4",
        section: "Sem I - Sec L (CSE)",
        day: "Monday",
        time: "12:40 PM - 01:35 PM",
        code: "PSC (1Bxxx105)",
        subject: "Program-Specific Course",
        teacher: "Mr. Shreyas",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "mon-5",
        section: "Sem I - Sec L (CSE)",
        day: "Monday",
        time: "01:35 PM - 02:30 PM",
        code: "1BSKS106",
        subject: "Soft Skills",
        teacher: "Ms. Sheethal C",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "mon-6",
        section: "Sem I - Sec L (CSE)",
        day: "Monday",
        time: "02:30 PM - 03:25 PM",
        code: "PSC LAB-L1 / PHY LAB-L2",
        subject: "PSC Lab (L1) / Physics Lab (L2)",
        teacher: "Mr. Shreyas & Ms. Likhitha N",
        room: "NB413",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "mon-7",
        section: "Sem I - Sec L (CSE)",
        day: "Monday",
        time: "03:25 PM - 04:20 PM",
        code: "PSC LAB-L1 / PHY LAB-L2",
        subject: "PSC Lab (L1) / Physics Lab (L2)",
        teacher: "Mr. Shreyas & Ms. Likhitha N",
        room: "NB413",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },

      // TUESDAY
      {
        id: "tue-1",
        section: "Sem I - Sec L (CSE)",
        day: "Tuesday",
        time: "09:00 AM - 09:55 AM",
        code: "1BCEDS103",
        subject: "CAED for CSE stream",
        teacher: "Dr. G. Balakumar, Mr. Abhiram A, & Mr. Chandrashekar B",
        room: "M202",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "tue-2",
        section: "Sem I - Sec L (CSE)",
        day: "Tuesday",
        time: "09:55 AM - 10:50 AM",
        code: "1BCEDS103",
        subject: "CAED for CSE stream",
        teacher: "Dr. G. Balakumar, Mr. Abhiram A, & Mr. Chandrashekar B",
        room: "M202",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "tue-3",
        section: "Sem I - Sec L (CSE)",
        day: "Tuesday",
        time: "11:00 AM - 11:55 AM",
        code: "1BMATS101",
        subject: "Calculus and Linear Algebra",
        teacher: "Mr. Srinivas K",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "tue-4",
        section: "Sem I - Sec L (CSE)",
        day: "Tuesday",
        time: "12:40 PM - 01:35 PM",
        code: "1BPHYS102",
        subject: "Quantum Physics and Applications",
        teacher: "Ms. Likhitha N",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "tue-5",
        section: "Sem I - Sec L (CSE)",
        day: "Tuesday",
        time: "01:35 PM - 02:30 PM",
        code: "ESCI (1Bxxx105)",
        subject: "Engineering Science Courses-I",
        teacher: "CSE / Engg. Science Faculty",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "tue-6",
        section: "Sem I - Sec L (CSE)",
        day: "Tuesday",
        time: "02:30 PM - 03:25 PM",
        code: "1BKSK109 / 1BKBK109",
        subject: "Samskrutika Kannada / Balake Kannada",
        teacher: "Mr. Ramkumar S, & Dr. Majuladevi M",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "tue-7",
        section: "Sem I - Sec L (CSE)",
        day: "Tuesday",
        time: "03:25 PM - 04:20 PM",
        code: "LG",
        subject: "Local Guardian / Mentoring",
        teacher: "Section Mentor",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },

      // WEDNESDAY
      {
        id: "wed-1",
        section: "Sem I - Sec L (CSE)",
        day: "Wednesday",
        time: "09:00 AM - 09:55 AM",
        code: "1BPHYS102",
        subject: "Quantum Physics and Applications",
        teacher: "Ms. Likhitha N",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "wed-2",
        section: "Sem I - Sec L (CSE)",
        day: "Wednesday",
        time: "09:55 AM - 10:50 AM",
        code: "PSC (1Bxxx105)",
        subject: "Program-Specific Course",
        teacher: "Mr. Shreyas",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "wed-3",
        section: "Sem I - Sec L (CSE)",
        day: "Wednesday",
        time: "11:00 AM - 11:55 AM",
        code: "1BMATS101",
        subject: "Calculus and Linear Algebra",
        teacher: "Mr. Srinivas K",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "wed-4",
        section: "Sem I - Sec L (CSE)",
        day: "Wednesday",
        time: "12:40 PM - 01:35 PM",
        code: "ESCI (1Bxxx105)",
        subject: "Engineering Science Courses-I",
        teacher: "CSE / Engg. Science Faculty",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "wed-5",
        section: "Sem I - Sec L (CSE)",
        day: "Wednesday",
        time: "01:35 PM - 02:30 PM",
        code: "LIB",
        subject: "Library",
        teacher: "Library Staff",
        room: "Central Library",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "wed-6",
        section: "Sem I - Sec L (CSE)",
        day: "Wednesday",
        time: "02:30 PM - 03:25 PM",
        code: "IDT LAB (1BIDTL158)",
        subject: "IDT Lab",
        teacher: "Ms. Shivarajini",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "wed-7",
        section: "Sem I - Sec L (CSE)",
        day: "Wednesday",
        time: "03:25 PM - 04:20 PM",
        code: "IDT LAB (1BIDTL158)",
        subject: "IDT Lab",
        teacher: "Ms. Shivarajini",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },

      // THURSDAY
      {
        id: "thu-1",
        section: "Sem I - Sec L (CSE)",
        day: "Thursday",
        time: "09:00 AM - 09:55 AM",
        code: "PSC (1Bxxx105)",
        subject: "Program-Specific Course",
        teacher: "Mr. Shreyas",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "thu-2",
        section: "Sem I - Sec L (CSE)",
        day: "Thursday",
        time: "09:55 AM - 10:50 AM",
        code: "1BMATS101",
        subject: "Calculus and Linear Algebra",
        teacher: "Mr. Srinivas K",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "thu-3",
        section: "Sem I - Sec L (CSE)",
        day: "Thursday",
        time: "11:00 AM - 11:55 AM",
        code: "1BSKS106",
        subject: "Soft Skills",
        teacher: "Ms. Sheethal C",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "thu-4",
        section: "Sem I - Sec L (CSE)",
        day: "Thursday",
        time: "12:40 PM - 01:35 PM",
        code: "1BKSK109 / 1BKBK109",
        subject: "Samskrutika Kannada / Balake Kannada",
        teacher: "Mr. Ramkumar S, & Dr. Majuladevi M",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "thu-5",
        section: "Sem I - Sec L (CSE)",
        day: "Thursday",
        time: "01:35 PM - 02:30 PM",
        code: "1BPHYS102",
        subject: "Quantum Physics and Applications",
        teacher: "Ms. Likhitha N",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "thu-6",
        section: "Sem I - Sec L (CSE)",
        day: "Thursday",
        time: "02:30 PM - 03:25 PM",
        code: "PHY LAB-L1 / PSC LAB-L2",
        subject: "Physics Lab (L1) / PSC Lab (L2)",
        teacher: "Ms. Likhitha N & Mr. Shreyas",
        room: "NB413",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "thu-7",
        section: "Sem I - Sec L (CSE)",
        day: "Thursday",
        time: "03:25 PM - 04:20 PM",
        code: "PHY LAB-L1 / PSC LAB-L2",
        subject: "Physics Lab (L1) / PSC Lab (L2)",
        teacher: "Ms. Likhitha N & Mr. Shreyas",
        room: "NB413",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },

      // FRIDAY
      {
        id: "fri-1",
        section: "Sem I - Sec L (CSE)",
        day: "Friday",
        time: "09:00 AM - 09:55 AM",
        code: "ESCI (1Bxxx105)",
        subject: "Engineering Science Courses-I",
        teacher: "CSE / Engg. Science Faculty",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "fri-2",
        section: "Sem I - Sec L (CSE)",
        day: "Friday",
        time: "09:55 AM - 10:50 AM",
        code: "PSC (1Bxxx105)",
        subject: "Program-Specific Course",
        teacher: "Mr. Shreyas",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "fri-3",
        section: "Sem I - Sec L (CSE)",
        day: "Friday",
        time: "11:00 AM - 11:55 AM",
        code: "1BCEDS103",
        subject: "CAED for CSE stream",
        teacher: "Dr. G. Balakumar, Mr. Abhiram A, & Mr. Chandrashekar B",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "fri-4",
        section: "Sem I - Sec L (CSE)",
        day: "Friday",
        time: "12:40 PM - 01:35 PM",
        code: "1BMATS101",
        subject: "Calculus and Linear Algebra",
        teacher: "Mr. Srinivas K",
        room: "B204",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "fri-5",
        section: "Sem I - Sec L (CSE)",
        day: "Friday",
        time: "01:35 PM - 02:30 PM",
        code: "LIB",
        subject: "Library",
        teacher: "Library Staff",
        room: "Central Library",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "fri-6",
        section: "Sem I - Sec L (CSE)",
        day: "Friday",
        time: "02:30 PM - 03:25 PM",
        code: "FORUM / CLUB ACTIVITIES",
        subject: "Forum / Club Activities",
        teacher: "Student Forum Coordinators",
        room: "B204 / Seminar Hall",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
      {
        id: "fri-7",
        section: "Sem I - Sec L (CSE)",
        day: "Friday",
        time: "03:25 PM - 04:20 PM",
        code: "FORUM / CLUB ACTIVITIES",
        subject: "Forum / Club Activities",
        teacher: "Student Forum Coordinators",
        room: "B204 / Seminar Hall",
        checkedIn: false,
        gps: "",
        updatedAt: "",
      },
    ];

    /* ==================== INLINE SVG ICONS ==================== */
    function PulseIcon({ className = "w-3.5 h-3.5" }) {
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      );
    }

    function CalendarIcon({ className = "w-4 h-4" }) {
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    }

    function CheckCircleIcon({ className = "w-4 h-4" }) {
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      );
    }

    function BuildingIcon({ className = "w-4 h-4" }) {
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
          <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
          <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
          <path d="M10 6h4" />
          <path d="M10 10h4" />
          <path d="M10 14h4" />
          <path d="M10 18h4" />
        </svg>
      );
    }

    function ClockIcon({ className = "w-4 h-4" }) {
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    }

    function MapPinIcon({ className = "w-4 h-4" }) {
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    }

    function SearchIcon({ className = "w-4 h-4" }) {
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      );
    }

    function LockIcon({ className = "w-5 h-5" }) {
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );
    }

    /* ==================== HELPERS ==================== */
    function escapeHtml(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function resolveCampusBlockForRoom(roomStr) {
      const r = String(roomStr || "").toUpperCase();
      if (r.includes("NB") || r.includes("413")) {
        return CAMPUS_LOCATIONS[2]; // New Block / Labs (NB413)
      }
      if (r.includes("M202") || r.includes("MECH")) {
        return CAMPUS_LOCATIONS[1]; // Main / Mechanical Block (M202)
      }
      if (r.includes("LIB")) {
        return CAMPUS_LOCATIONS[3]; // Library
      }
      return CAMPUS_LOCATIONS[0]; // Science Block (B204)
    }

    function parseCoordsFromGpsString(gpsStr) {
      const m = String(gpsStr || "").match(/(-?\d+\.\d+)[^0-9.-]+(-?\d+\.\d+)/);
      if (!m) return null;
      const lat = parseFloat(m[1]);
      const lng = parseFloat(m[2]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return { lat, lng };
    }

    function getClassCoordinates(cls) {
      if (typeof cls.lat === "number" && typeof cls.lng === "number" && Number.isFinite(cls.lat) && Number.isFinite(cls.lng)) {
        return { lat: cls.lat, lng: cls.lng };
      }
      const parsed = parseCoordsFromGpsString(cls.gps);
      if (parsed && Math.abs(parsed.lat - 12.9716) > 0.01) {
        return parsed;
      }
      const block = resolveCampusBlockForRoom(cls.room);
      return { lat: block.lat, lng: block.lng };
    }

    function buildGoogleMapsWalkUrl(lat, lng) {
      return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}&travelmode=walking`;
    }

    function formatLatLng(lat, lng) {
      const latDir = lat >= 0 ? "N" : "S";
      const lngDir = lng >= 0 ? "E" : "W";
      return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
    }

    function getDefaultState() {
      return {
        sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
        classes: DEFAULT_CLASSES.map((c) => ({ ...c })),
      };
    }

    function loadInitialState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return getDefaultState();
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.sections) || !Array.isArray(parsed.classes)) {
          return getDefaultState();
        }
        const migratedClasses = parsed.classes.map((c) => {
          if (c.checkedIn && (!c.lat || (c.gps && c.gps.includes("12.9716")))) {
            const block = resolveCampusBlockForRoom(c.room);
            return {
              ...c,
              lat: block.lat,
              lng: block.lng,
              gpsSource: c.gpsSource || "simulated",
              gps: `${formatLatLng(block.lat, block.lng)} (${block.name} · ${c.room})`,
            };
          }
          return c;
        });
        return { sections: parsed.sections, classes: migratedClasses };
      } catch (err) {
        return getDefaultState();
      }
    }

    function getTodayWeekday() {
      const idx = new Date().getDay();
      if (idx >= 1 && idx <= 5) return DAYS[idx - 1];
      return "Monday";
    }

    function parseTimeToMinutes(timeStr) {
      const match = String(timeStr || "").match(/^(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      if (!match) return -1;
      let hours = parseInt(match[1], 10);
      const mins = parseInt(match[2], 10);
      const meridiem = match[3].toUpperCase();
      if (meridiem === "PM" && hours !== 12) hours += 12;
      if (meridiem === "AM" && hours === 12) hours = 0;
      return hours * 60 + mins;
    }

    function isSlotCurrentlyActive(timeRange, dayName) {
      const todayName = getTodayWeekday();
      const realDayIdx = new Date().getDay();
      if (realDayIdx < 1 || realDayIdx > 5 || dayName !== todayName) return false;
      const parts = String(timeRange || "").split("-").map((s) => s.trim());
      if (parts.length !== 2) return false;
      const start = parseTimeToMinutes(parts[0]);
      const end = parseTimeToMinutes(parts[1]);
      if (start < 0 || end < 0) return false;
      const now = new Date();
      const nowMins = now.getHours() * 60 + now.getMinutes();
      return nowMins >= start && nowMins <= end;
    }

    function getGridSlotCategoryStyle(cls) {
      const roomUpper = String(cls.room || "").toUpperCase();
      const codeUpper = String(cls.code || "").toUpperCase();
      if (roomUpper.includes("NB413") || roomUpper.includes("NB")) {
        return {
          card: "bg-emerald-50/75 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300",
          codeText: "text-emerald-700",
          roomBadge: "bg-emerald-100 text-emerald-800",
          label: "Lab",
        };
      }
      if (roomUpper.includes("M202") || codeUpper.includes("1BCEDS103")) {
        return {
          card: "bg-amber-50/80 border-amber-200 hover:bg-amber-50 hover:border-amber-300",
          codeText: "text-amber-800",
          roomBadge: "bg-amber-100 text-amber-900",
          label: "CAED",
        };
      }
      return {
        card: "bg-blue-50/65 border-blue-200/90 hover:bg-blue-50 hover:border-blue-300",
        codeText: "text-blue-700",
        roomBadge: "bg-blue-100 text-blue-800",
        label: "Theory",
      };
    }

    function createCampusPinIcon(color, label) {
      const safeLabel = escapeHtml(label);
      return L.divIcon({
        className: "custom-leaflet-pin",
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
            <div style="background:${color};color:#ffffff;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;padding:3px 7px;border-radius:6px;border:2px solid #ffffff;box-shadow:0 3px 8px rgba(15,23,42,0.28);white-space:nowrap;">
              ${safeLabel}
            </div>
            <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${color};margin-top:-1px;"></div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        popupAnchor: [0, -28],
      });
    }

    function createLiveCheckInIcon(color, roomLabel) {
      const safeRoom = escapeHtml(roomLabel);
      return L.divIcon({
        className: "custom-leaflet-pin",
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
            <div style="display:flex;align-items:center;gap:4px;background:${color};color:#ffffff;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;padding:4px 8px;border-radius:8px;border:2px solid #ffffff;box-shadow:0 4px 12px rgba(15,23,42,0.34);white-space:nowrap;">
              <span style="display:inline-block;width:6px;height:6px;border-radius:9999px;background:#ffffff;"></span>
              <span>${safeRoom}</span>
            </div>
            <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid ${color};margin-top:-1px;"></div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        popupAnchor: [0, -32],
      });
    }

    function buildCampusLocationPopupHtml(loc) {
      const walkUrl = buildGoogleMapsWalkUrl(loc.lat, loc.lng);
      return `
        <div style="font-family:'DM Sans',system-ui,sans-serif;min-width:210px;">
          <div style="font-size:11px;font-weight:600;color:#475569;margin-bottom:2px;">Sir MVIT Campus Landmark</div>
          <div style="font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:14px;font-weight:700;color:#0f172a;margin-bottom:4px;">${escapeHtml(loc.name)} (${escapeHtml(loc.roomLabel)})</div>
          <div style="font-size:12px;color:#475569;margin-bottom:8px;">${escapeHtml(loc.description)}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#64748b;margin-bottom:10px;">${formatLatLng(loc.lat, loc.lng)}</div>
          <a href="${walkUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;justify-content:center;width:100%;padding:7px 12px;background:#0f172a;color:#ffffff;border-radius:7px;font-size:12px;font-weight:600;text-decoration:none;">
            Navigate / Get Directions
          </a>
        </div>
      `;
    }

    function buildLiveCheckInPopupHtml(cls, coords, statusLabel, pinColor) {
      const walkUrl = buildGoogleMapsWalkUrl(coords.lat, coords.lng);
      const sourceText =
        cls.gpsSource === "browser"
          ? "Browser Live GPS"
          : cls.gpsSource === "simulated"
          ? "Simulated Campus GPS"
          : "Campus Block Pin";

      return `
        <div style="font-family:'DM Sans',system-ui,sans-serif;min-width:230px;">
          <div style="font-size:11px;font-weight:700;color:${pinColor};margin-bottom:3px;">${escapeHtml(statusLabel)} · ${escapeHtml(sourceText)}</div>
          <div style="font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:14px;font-weight:700;color:#0f172a;margin-bottom:6px;">${escapeHtml(cls.subject)}</div>
          <div style="font-size:12px;color:#334155;line-height:1.5;margin-bottom:8px;">
            <div><strong>Faculty:</strong> ${escapeHtml(cls.teacher)}</div>
            <div><strong>Room:</strong> <span style="font-family:'JetBrains Mono',monospace;font-weight:600;">${escapeHtml(cls.room)}</span></div>
            <div><strong>Check-In Time:</strong> <span style="font-family:'JetBrains Mono',monospace;">${escapeHtml(cls.updatedAt || "Just now")}</span></div>
            <div><strong>Slot:</strong> ${escapeHtml(cls.day)} · ${escapeHtml(cls.time)}</div>
          </div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#64748b;margin-bottom:10px;">${formatLatLng(coords.lat, coords.lng)}</div>
          <a href="${walkUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;justify-content:center;width:100%;padding:7px 12px;background:#4f46e5;color:#ffffff;border-radius:7px;font-size:12px;font-weight:600;text-decoration:none;">
            Navigate / Get Directions
          </a>
        </div>
      `;
    }

    function getLivePinMeta(cls) {
      const activeNow = isSlotCurrentlyActive(cls.time, cls.day);
      if (activeNow) {
        return { color: "#059669", label: "In Session Now" };
      }
      if (cls.gpsSource === "browser") {
        return { color: "#0d9488", label: "Live GPS Check-In" };
      }
      return { color: "#d97706", label: "Teacher Checked In" };
    }

    function hasScrollableHorizontalParent(target, stopBoundary) {
      let node = target;
      while (node && node !== stopBoundary) {
        if (node.nodeType === 1) {
          if (node.dataset && node.dataset.noSwipe === "true") {
            return true;
          }
          const style = window.getComputedStyle(node);
          const overflowX = style.overflowX;
          if (
            (overflowX === "auto" || overflowX === "scroll") &&
            node.scrollWidth > node.clientWidth + 2
          ) {
            return true;
          }
        }
        node = node.parentElement;
      }
      return false;
    }

    function LeafletCampusMap({
      heightClass = "h-[540px]",
      checkedInClasses = [],
      filterMode = "all",
      focusTarget = null,
      centerOverride = null,
      onOpenFullMap = null,
      isMini = false,
      transitionNonce = 0,
    }) {
      const containerRef = useRef(null);
      const mapRef = useRef(null);
      const markersLayerRef = useRef(null);
      const markerByIdRef = useRef({});
      const [leafletError, setLeafletError] = useState(false);

      // Initialize Leaflet map
      useEffect(() => {
        if (!containerRef.current) return;
        if (typeof window.L === "undefined") {
          setLeafletError(true);
          return;
        }
        if (mapRef.current) return;

        const initialLat = centerOverride?.lat ?? SIR_MVIT_CENTER.lat;
        const initialLng = centerOverride?.lng ?? SIR_MVIT_CENTER.lng;
        const initialZoom = centerOverride?.zoom ?? SIR_MVIT_CENTER.zoom;

        const map = L.map(containerRef.current, {
          center: [initialLat, initialLng],
          zoom: initialZoom,
          zoomControl: true,
          scrollWheelZoom: !isMini,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: "&copy; OpenStreetMap contributors",
        }).addTo(map);

        const layerGroup = L.layerGroup().addTo(map);
        mapRef.current = map;
        markersLayerRef.current = layerGroup;

        const t1 = setTimeout(() => map.invalidateSize(), 60);
        const t2 = setTimeout(() => map.invalidateSize(), 320);

        const onInvalidateEvent = () => {
          if (mapRef.current) {
            mapRef.current.invalidateSize();
          }
        };
        window.addEventListener("classpulse-invalidate-map", onInvalidateEvent);

        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
          window.removeEventListener("classpulse-invalidate-map", onInvalidateEvent);
          map.remove();
          mapRef.current = null;
          markersLayerRef.current = null;
          markerByIdRef.current = {};
        };
      }, []);

      // Re-validate map size after tab transitions finish
      useEffect(() => {
        if (!mapRef.current) return;
        const t1 = setTimeout(() => mapRef.current?.invalidateSize(), 80);
        const t2 = setTimeout(() => mapRef.current?.invalidateSize(), 310);
        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
        };
      }, [transitionNonce]);

      // Update markers whenever checkedInClasses or filterMode changes
      useEffect(() => {
        const map = mapRef.current;
        const layer = markersLayerRef.current;
        if (!map || !layer || typeof window.L === "undefined") return;

        layer.clearLayers();
        markerByIdRef.current = {};

        // 1. Default Campus Landmark Markers
        if (filterMode === "all" || filterMode === "campus") {
          CAMPUS_LOCATIONS.forEach((loc) => {
            const marker = L.marker([loc.lat, loc.lng], {
              icon: createCampusPinIcon(loc.color, loc.shortCode),
              title: `${loc.name} (${loc.roomLabel})`,
            });
            marker.bindPopup(buildCampusLocationPopupHtml(loc));
            marker.addTo(layer);
            markerByIdRef.current[`loc-${loc.id}`] = marker;
          });
        }

        // 2. Live Teacher Check-In Markers (color-coded)
        if (filterMode === "all" || filterMode === "live") {
          const coordCounts = {};
          checkedInClasses.forEach((cls) => {
            const base = getClassCoordinates(cls);
            const key = `${base.lat.toFixed(4)}_${base.lng.toFixed(4)}`;
            const idx = coordCounts[key] || 0;
            coordCounts[key] = idx + 1;

            const angle = idx * 1.4;
            const radius = idx === 0 ? 0 : 0.00011;
            const lat = base.lat + Math.sin(angle) * radius;
            const lng = base.lng + Math.cos(angle) * radius;

            const { color, label } = getLivePinMeta(cls);
            const marker = L.marker([lat, lng], {
              icon: createLiveCheckInIcon(color, cls.room || "LIVE"),
              zIndexOffset: 600,
              title: `${cls.subject} — ${cls.teacher}`,
            });

            marker.bindPopup(
              buildLiveCheckInPopupHtml(cls, { lat, lng }, label, color)
            );
            marker.addTo(layer);
            markerByIdRef.current[`cls-${cls.id}`] = marker;
          });
        }

        setTimeout(() => {
          map.invalidateSize();
        }, 60);
      }, [checkedInClasses, filterMode]);

      // Pan/zoom to focus target and open popup
      useEffect(() => {
        const map = mapRef.current;
        if (!map || !focusTarget) return;
        map.setView([focusTarget.lat, focusTarget.lng], focusTarget.zoom || SIR_MVIT_CENTER.zoom, {
          animate: true,
        });
        if (focusTarget.markerKey && markerByIdRef.current[focusTarget.markerKey]) {
          setTimeout(() => {
            markerByIdRef.current[focusTarget.markerKey]?.openPopup();
          }, 220);
        }
      }, [focusTarget]);

      if (leafletError) {
        return (
          <div className={`${heightClass} w-full bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center p-6 text-center space-y-2`}>
            <p className="text-sm font-semibold text-slate-800">
              Interactive map could not load Leaflet CDN
            </p>
            <p className="text-xs text-slate-500 max-w-md">
              Check your internet connection to load OpenStreetMap tiles and Leaflet.js, or open Sir MVIT directly in Google Maps.
            </p>
            <a
              href={buildGoogleMapsWalkUrl(SIR_MVIT_CENTER.lat, SIR_MVIT_CENTER.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
            >
              Open Sir MVIT in Google Maps
            </a>
          </div>
        );
      }

      return (
        <div className="relative h-full">
          <div
            ref={containerRef}
            className={`${heightClass} w-full rounded-xl border border-slate-200 overflow-hidden bg-slate-100`}
          />
          {isMini && onOpenFullMap && (
            <button
              type="button"
              onClick={onOpenFullMap}
              className="absolute bottom-3 left-3 z-[400] px-3 py-1.5 rounded-lg bg-slate-900/95 hover:bg-slate-900 text-white text-xs font-semibold shadow-sm transition-colors whitespace-nowrap"
            >
              Expand Full Campus Map
            </button>
          )}
        </div>
      );
    }

    function App() {
      // Simple demo login: one ID for each role and one shared demo password.
      const [currentRole, setCurrentRole] = useState(null);
      const [selectedLoginRole, setSelectedLoginRole] = useState("student");
      const [loginId, setLoginId] = useState("");
      const [loginPassword, setLoginPassword] = useState("");
      const [loginError, setLoginError] = useState("");

      const demoAccounts = {
        student: "student01",
        teacher: "teacher01",
        admin: "admin01",
      };
      const roleTabIds = currentRole === "student"
        ? ["student", "grid", "map"]
        : currentRole === "teacher"
          ? ["grid", "map", "teacher"]
          : ["student", "grid", "map", "teacher", "admin"];
      const roleTabIdsRef = useRef(roleTabIds);
      roleTabIdsRef.current = roleTabIds;
      const visibleTabs = TAB_META.filter((tab) => roleTabIds.includes(tab.id));

      const [data, setData] = useState(loadInitialState);
      const [activeTab, setActiveTab] = useState("student");
      const [tabTransitionNonce, setTabTransitionNonce] = useState(0);
      const [selectedSection, setSelectedSection] = useState(() => {
        const initial = loadInitialState();
        return initial.sections[0]?.name || "Sem I - Sec L (CSE)";
      });
      const [selectedDay, setSelectedDay] = useState(getTodayWeekday);
      const [searchQuery, setSearchQuery] = useState("");
      const [nowClock, setNowClock] = useState(() =>
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );

      // Campus Map state
      const [mapFilter, setMapFilter] = useState("all");
      const [mapFocus, setMapFocus] = useState(null);

      // Teacher Check-In state
      const [teacherSection, setTeacherSection] = useState(selectedSection);
      const [teacherDay, setTeacherDay] = useState(getTodayWeekday);
      const [teacherClassId, setTeacherClassId] = useState("");
      const [teacherNameInput, setTeacherNameInput] = useState("");
      const [teacherRoomInput, setTeacherRoomInput] = useState("");
      const [teacherGps, setTeacherGps] = useState("");
      const [teacherLat, setTeacherLat] = useState(null);
      const [teacherLng, setTeacherLng] = useState(null);
      const [teacherGpsSource, setTeacherGpsSource] = useState("");
      const [isLocatingGps, setIsLocatingGps] = useState(false);
      const [gpsErrorMsg, setGpsErrorMsg] = useState("");
      const [teacherFeedback, setTeacherFeedback] = useState("");

      // Admin state
      const [adminUnlocked, setAdminUnlocked] = useState(true);
      const [pinInput, setPinInput] = useState("");
      const [pinError, setPinError] = useState("");
      const [newSectionName, setNewSectionName] = useState("");
      const [newSectionBranch, setNewSectionBranch] = useState("CSE");
      const [newSectionRoom, setNewSectionRoom] = useState("B204");
      const [newSectionBlock, setNewSectionBlock] = useState("Science Block");

      // Admin class editor
      const [editingId, setEditingId] = useState("");
      const [formSection, setFormSection] = useState(selectedSection);
      const [formDay, setFormDay] = useState("Monday");
      const [formTime, setFormTime] = useState(TIME_SLOTS[0]);
      const [formCode, setFormCode] = useState("");
      const [formSubject, setFormSubject] = useState("");
      const [formTeacher, setFormTeacher] = useState("");
      const [formRoom, setFormRoom] = useState("B204");
      const [adminFilterDay, setAdminFilterDay] = useState("ALL");
      const [adminFilterSection, setAdminFilterSection] = useState("ALL");
      const [adminNotice, setAdminNotice] = useState("");

      // Swipe & GPU transition refs
      const swipeViewportRef = useRef(null);
      const swipeStageRef = useRef(null);
      const prevTabRef = useRef("student");
      const touchStartRef = useRef(null);
      const wheelAccumRef = useRef(0);
      const wheelResetTimerRef = useRef(null);
      const wheelCooldownUntilRef = useRef(0);
      const mouseSwipeRef = useRef(null);

      function switchTab(nextTab) {
        if (!roleTabIdsRef.current.includes(nextTab) || nextTab === activeTab) return;
        prevTabRef.current = activeTab;
        setActiveTab(nextTab);
        setTabTransitionNonce((n) => n + 1);
      }

      function handleLogin(event) {
        event.preventDefault();
        const expectedId = demoAccounts[selectedLoginRole];
        if (loginId.trim().toLowerCase() === expectedId && loginPassword === "12345678") {
          setCurrentRole(selectedLoginRole);
          setLoginError("");
          setLoginPassword("");
          setActiveTab(selectedLoginRole === "teacher" ? "grid" : "student");
          setTabTransitionNonce((n) => n + 1);
        } else {
          setLoginError("Login ID or password is incorrect. Please check your selected role.");
        }
      }

      function handleLogout() {
        setCurrentRole(null);
        setLoginId("");
        setLoginPassword("");
        setLoginError("");
        setSelectedLoginRole("student");
        setActiveTab("student");
        setAdminUnlocked(true);
      }

      // GPU-accelerated slide transition (translate3d + opacity) without DOM duplication or lag
      useLayoutEffect(() => {
        const el = swipeStageRef.current;
        if (!el) return;

        const oldIdx = roleTabIdsRef.current.indexOf(prevTabRef.current);
        const newIdx = roleTabIdsRef.current.indexOf(activeTab);
        if (oldIdx === newIdx || oldIdx === -1 || newIdx === -1) return;

        const dir = newIdx > oldIdx ? 1 : -1;
        const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (reducedMotion) {
          el.style.transition = "none";
          el.style.transform = "translate3d(0, 0, 0)";
          el.style.opacity = "1";
          window.dispatchEvent(new CustomEvent("classpulse-invalidate-map"));
          return;
        }

        el.style.transition = "none";
        el.style.transform = `translate3d(${dir * 48}px, 0, 0)`;
        el.style.opacity = "0";
        // Force synchronous frame start so GPU transition triggers smoothly
        el.getBoundingClientRect();

        el.style.transition = "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease";
        el.style.transform = "translate3d(0, 0, 0)";
        el.style.opacity = "1";

        let settled = false;
        const notifyMap = () => {
          if (settled) return;
          settled = true;
          window.dispatchEvent(new CustomEvent("classpulse-invalidate-map"));
        };

        const onTransitionEnd = (ev) => {
          if (ev.target === el && ev.propertyName === "transform") {
            notifyMap();
          }
        };
        el.addEventListener("transitionend", onTransitionEnd);
        const safetyTimer = setTimeout(notifyMap, 310);

        return () => {
          el.removeEventListener("transitionend", onTransitionEnd);
          clearTimeout(safetyTimer);
        };
      }, [activeTab]);

      // Touch Swipe Handlers (Mobile & Tablet)
      function handleTouchStart(e) {
        if (!e.touches || e.touches.length !== 1) {
          touchStartRef.current = null;
          return;
        }
        const target = e.target;
        if (target && target.closest && target.closest(".leaflet-container")) {
          touchStartRef.current = null;
          return;
        }
        if (hasScrollableHorizontalParent(target, swipeViewportRef.current)) {
          touchStartRef.current = null;
          return;
        }
        touchStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          time: Date.now(),
        };
      }

      function handleTouchEnd(e) {
        if (!touchStartRef.current || !e.changedTouches || !e.changedTouches.length) return;
        const start = touchStartRef.current;
        touchStartRef.current = null;

        const deltaX = e.changedTouches[0].clientX - start.x;
        const deltaY = e.changedTouches[0].clientY - start.y;
        const elapsed = Date.now() - start.time;

        if (elapsed > 900) return;
        if (Math.abs(deltaX) > 60 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
          const currentIdx = roleTabIdsRef.current.indexOf(activeTab);
          if (deltaX < 0 && currentIdx < roleTabIdsRef.current.length - 1) {
            switchTab(roleTabIdsRef.current[currentIdx + 1]);
          } else if (deltaX > 0 && currentIdx > 0) {
            switchTab(roleTabIdsRef.current[currentIdx - 1]);
          }
        }
      }

      function handleTouchCancel() {
        touchStartRef.current = null;
      }

      // Trackpad / Mouse Horizontal Swipe via Wheel Event
      function handleWheel(e) {
        const now = Date.now();
        if (now < wheelCooldownUntilRef.current) return;

        const target = e.target;
        if (target && target.closest && target.closest(".leaflet-container")) {
          wheelAccumRef.current = 0;
          return;
        }
        if (hasScrollableHorizontalParent(target, swipeViewportRef.current)) {
          wheelAccumRef.current = 0;
          return;
        }

        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5 && Math.abs(e.deltaX) > 2) {
          wheelAccumRef.current += e.deltaX;
          if (wheelResetTimerRef.current) clearTimeout(wheelResetTimerRef.current);
          wheelResetTimerRef.current = setTimeout(() => {
            wheelAccumRef.current = 0;
          }, 220);

          if (Math.abs(wheelAccumRef.current) > 60) {
            const currentIdx = roleTabIdsRef.current.indexOf(activeTab);
            const deltaX = wheelAccumRef.current;
            wheelAccumRef.current = 0;
            wheelCooldownUntilRef.current = now + 450;

            if (deltaX > 0 && currentIdx < roleTabIdsRef.current.length - 1) {
              switchTab(roleTabIdsRef.current[currentIdx + 1]);
            } else if (deltaX < 0 && currentIdx > 0) {
              switchTab(roleTabIdsRef.current[currentIdx - 1]);
            }
          }
        }
      }

      // Mouse Click-Drag Horizontal Swipe (only outside interactive controls/map/tables)
      function handleMouseDown(e) {
        if (e.button !== 0) return;
        const target = e.target;
        if (
          target &&
          target.closest &&
          target.closest(".leaflet-container, input, select, textarea, button, a, table")
        ) {
          mouseSwipeRef.current = null;
          return;
        }
        if (hasScrollableHorizontalParent(target, swipeViewportRef.current)) {
          mouseSwipeRef.current = null;
          return;
        }
        mouseSwipeRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
      }

      function handleMouseUp(e) {
        if (!mouseSwipeRef.current) return;
        const start = mouseSwipeRef.current;
        mouseSwipeRef.current = null;

        // Avoid interfering if user was selecting text
        const sel = window.getSelection ? window.getSelection().toString() : "";
        if (sel && sel.length > 0) return;

        const deltaX = e.clientX - start.x;
        const deltaY = e.clientY - start.y;
        const elapsed = Date.now() - start.time;

        if (elapsed > 750) return;
        if (Math.abs(deltaX) > 85 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
          const currentIdx = roleTabIdsRef.current.indexOf(activeTab);
          if (deltaX < 0 && currentIdx < roleTabIdsRef.current.length - 1) {
            switchTab(roleTabIdsRef.current[currentIdx + 1]);
          } else if (deltaX > 0 && currentIdx > 0) {
            switchTab(roleTabIdsRef.current[currentIdx - 1]);
          }
        }
      }

      // Sync clock every 30s
      useEffect(() => {
        const timer = setInterval(() => {
          setNowClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
        }, 30000);
        return () => clearInterval(timer);
      }, []);

      // Persist to LocalStorage
      useEffect(() => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (err) {
          // Ignore storage quota / privacy mode errors
        }
      }, [data]);

      // Keep selectedSection valid if sections change
      useEffect(() => {
        if (!data.sections.some((s) => s.name === selectedSection)) {
          setSelectedSection(data.sections[0]?.name || "");
        }
        if (!data.sections.some((s) => s.name === teacherSection)) {
          setTeacherSection(data.sections[0]?.name || "");
        }
        if (!data.sections.some((s) => s.name === formSection)) {
          setFormSection(data.sections[0]?.name || "");
        }
      }, [data.sections]);

      const currentSectionMeta = useMemo(() => {
        return (
          data.sections.find((s) => s.name === selectedSection) || {
            name: selectedSection || "Unassigned",
            branch: "CSE",
            defaultRoom: "B204",
            block: "Science Block",
          }
        );
      }, [data.sections, selectedSection]);

      const dayClasses = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return data.classes
          .filter((c) => c.section === selectedSection && c.day === selectedDay)
          .filter((c) => {
            if (!q) return true;
            return (
              (c.code || "").toLowerCase().includes(q) ||
              (c.subject || "").toLowerCase().includes(q) ||
              (c.teacher || "").toLowerCase().includes(q) ||
              (c.room || "").toLowerCase().includes(q)
            );
          })
          .sort((a, b) => {
            const idxA = TIME_SLOTS.indexOf(a.time);
            const idxB = TIME_SLOTS.indexOf(b.time);
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            return parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time);
          });
      }, [data.classes, selectedSection, selectedDay, searchQuery]);

      const sectionClasses = useMemo(() => {
        return data.classes.filter((c) => c.section === selectedSection);
      }, [data.classes, selectedSection]);

      const checkedInTodayList = useMemo(() => {
        return dayClasses.filter((c) => c.checkedIn);
      }, [dayClasses]);

      const checkedInSectionList = useMemo(() => {
        return sectionClasses.filter((c) => c.checkedIn);
      }, [sectionClasses]);

      const allCheckedInClasses = useMemo(() => {
        return data.classes.filter((c) => c.checkedIn);
      }, [data.classes]);

      const miniMapCheckedIn = useMemo(() => {
        if (checkedInTodayList.length > 0) return checkedInTodayList;
        return checkedInSectionList;
      }, [checkedInTodayList, checkedInSectionList]);

      const miniMapCenter = useMemo(() => {
        if (miniMapCheckedIn.length > 0) {
          const latest = miniMapCheckedIn[miniMapCheckedIn.length - 1];
          const coords = getClassCoordinates(latest);
          return { lat: coords.lat, lng: coords.lng, zoom: 17 };
        }
        return SIR_MVIT_CENTER;
      }, [miniMapCheckedIn]);

      const currentOrNextSlot = useMemo(() => {
        const active = dayClasses.find((c) => isSlotCurrentlyActive(c.time, selectedDay));
        if (active) return { label: "In Session", slot: active };
        const checked = dayClasses.find((c) => c.checkedIn);
        if (checked) return { label: "Latest Check-In", slot: checked };
        if (dayClasses[0]) return { label: "First Period", slot: dayClasses[0] };
        return null;
      }, [dayClasses, selectedDay]);

      // Teacher filtered slots
      const teacherAvailableClasses = useMemo(() => {
        return data.classes
          .filter((c) => c.section === teacherSection && c.day === teacherDay)
          .sort((a, b) => TIME_SLOTS.indexOf(a.time) - TIME_SLOTS.indexOf(b.time));
      }, [data.classes, teacherSection, teacherDay]);

      useEffect(() => {
        const exists = teacherAvailableClasses.find((c) => c.id === teacherClassId);
        const target = exists || teacherAvailableClasses[0];
        if (target) {
          if (target.id !== teacherClassId) setTeacherClassId(target.id);
          setTeacherNameInput(target.teacher || "");
          setTeacherRoomInput(target.room || "");
          setTeacherGps(target.gps || "");
          setTeacherLat(typeof target.lat === "number" ? target.lat : null);
          setTeacherLng(typeof target.lng === "number" ? target.lng : null);
          setTeacherGpsSource(target.gpsSource || "");
        } else {
          setTeacherClassId("");
          setTeacherNameInput("");
          setTeacherRoomInput("");
          setTeacherGps("");
          setTeacherLat(null);
          setTeacherLng(null);
          setTeacherGpsSource("");
        }
        setGpsErrorMsg("");
      }, [teacherSection, teacherDay, teacherAvailableClasses]);

      function jumpToTeacherCheckIn(cls) {
        setTeacherSection(cls.section);
        setTeacherDay(cls.day);
        setTeacherClassId(cls.id);
        setTeacherNameInput(cls.teacher || "");
        setTeacherRoomInput(cls.room || "");
        setTeacherGps(cls.gps || "");
        setTeacherLat(typeof cls.lat === "number" ? cls.lat : null);
        setTeacherLng(typeof cls.lng === "number" ? cls.lng : null);
        setTeacherGpsSource(cls.gpsSource || "");
        setGpsErrorMsg("");
        setTeacherFeedback("");
        switchTab("teacher");
      }

      function handleTeacherClassSelect(id) {
        setTeacherClassId(id);
        const target = teacherAvailableClasses.find((c) => c.id === id);
        if (target) {
          setTeacherNameInput(target.teacher || "");
          setTeacherRoomInput(target.room || "");
          setTeacherGps(target.gps || "");
          setTeacherLat(typeof target.lat === "number" ? target.lat : null);
          setTeacherLng(typeof target.lng === "number" ? target.lng : null);
          setTeacherGpsSource(target.gpsSource || "");
        }
        setGpsErrorMsg("");
      }

      async function handleUseLiveBrowserGps() {
        setGpsErrorMsg("");
        setIsLocatingGps(true);

        try {
          // Capacitor asks Android for location permission when needed.
          let permission = await Geolocation.checkPermissions();
          if (permission.location !== "granted") {
            permission = await Geolocation.requestPermissions();
          }

          if (permission.location !== "granted") {
            setGpsErrorMsg("Location permission was denied. Allow location access in Android settings or use Simulate Campus GPS.");
            setIsLocatingGps(false);
            return;
          }

          const pos = await Geolocation.getCurrentPosition({
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          });

          const lat = Number(pos.coords.latitude.toFixed(6));
          const lng = Number(pos.coords.longitude.toFixed(6));
          const acc = Math.round(pos.coords.accuracy || 0);
          const roomVal = (teacherRoomInput || currentSectionMeta.defaultRoom || "B204").trim();

          setTeacherLat(lat);
          setTeacherLng(lng);
          setTeacherGpsSource("browser");
          setTeacherGps(`${formatLatLng(lat, lng)} (Live Device GPS · ±${acc}m · ${roomVal})`);
        } catch (err) {
          if (err?.code === "OS-PLUG-GLOC-0003" || err?.message?.toLowerCase().includes("permission")) {
            setGpsErrorMsg("Location permission was denied. Allow location access in Android settings or use Simulate Campus GPS.");
          } else if (err?.message?.toLowerCase().includes("timeout")) {
            setGpsErrorMsg("GPS request timed out. Try again or use Simulate Campus GPS.");
          } else {
            setGpsErrorMsg("Could not read live device GPS. Use Simulate Campus GPS for campus pin placement.");
          }
        } finally {
          setIsLocatingGps(false);
        }
      }

      function handleSimulateGPS() {
        setGpsErrorMsg("");
        const roomVal = (teacherRoomInput || currentSectionMeta.defaultRoom || "B204").trim();
        const block = resolveCampusBlockForRoom(roomVal);
        const jitterLat = (Math.random() - 0.5) * 0.00024;
        const jitterLng = (Math.random() - 0.5) * 0.00024;
        const lat = Number((block.lat + jitterLat).toFixed(5));
        const lng = Number((block.lng + jitterLng).toFixed(5));
        setTeacherLat(lat);
        setTeacherLng(lng);
        setTeacherGpsSource("simulated");
        setTeacherGps(`${formatLatLng(lat, lng)} (${block.name} · ${roomVal})`);
      }

      function handleClearGpsInput() {
        setTeacherGps("");
        setTeacherLat(null);
        setTeacherLng(null);
        setTeacherGpsSource("");
        setGpsErrorMsg("");
      }

      function handleTeacherSubmit(e) {
        e.preventDefault();
        if (!teacherClassId) return;
        const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const updatedTeacher = teacherNameInput.trim();
        const updatedRoom = teacherRoomInput.trim();

        let finalLat = teacherLat;
        let finalLng = teacherLng;
        let finalSource = teacherGpsSource;
        let finalGps = teacherGps;

        if (typeof finalLat !== "number" || typeof finalLng !== "number") {
          const block = resolveCampusBlockForRoom(updatedRoom);
          finalLat = block.lat;
          finalLng = block.lng;
          finalSource = "simulated";
          finalGps = `${formatLatLng(finalLat, finalLng)} (${block.name} · ${updatedRoom})`;
          setTeacherLat(finalLat);
          setTeacherLng(finalLng);
          setTeacherGpsSource(finalSource);
          setTeacherGps(finalGps);
        }

        setData((prev) => ({
          ...prev,
          classes: prev.classes.map((c) =>
            c.id === teacherClassId
              ? {
                  ...c,
                  teacher: updatedTeacher,
                  room: updatedRoom,
                  checkedIn: true,
                  lat: finalLat,
                  lng: finalLng,
                  gpsSource: finalSource,
                  gps: finalGps,
                  updatedAt: timestamp,
                }
              : c
          ),
        }));

        setSelectedSection(teacherSection);
        setSelectedDay(teacherDay);
        setMapFocus({
          lat: finalLat,
          lng: finalLng,
          zoom: 18,
          markerKey: `cls-${teacherClassId}`,
          ts: Date.now(),
        });

        const cls = teacherAvailableClasses.find((c) => c.id === teacherClassId);
        setTeacherFeedback(
          `Checked in for ${cls ? cls.code + " — " + cls.subject : "class"} (${teacherDay}, ${
            cls ? cls.time : ""
          }) in Room ${updatedRoom} at ${timestamp}. Live pin updated on Campus Map.`
        );
      }

      function handleResetSingleCheckIn() {
        if (!teacherClassId) return;
        setData((prev) => ({
          ...prev,
          classes: prev.classes.map((c) =>
            c.id === teacherClassId
              ? { ...c, checkedIn: false, gps: "", lat: null, lng: null, gpsSource: "", updatedAt: "" }
              : c
          ),
        }));
        handleClearGpsInput();
        setTeacherFeedback("Check-in cleared for this slot. Status reverted to Scheduled.");
      }

      function focusMapOnClass(cls) {
        const coords = getClassCoordinates(cls);
        setMapFilter("all");
        setMapFocus({
          lat: coords.lat,
          lng: coords.lng,
          zoom: 18,
          markerKey: `cls-${cls.id}`,
          ts: Date.now(),
        });
        switchTab("map");
      }

      function focusMapOnLocation(loc) {
        setMapFocus({
          lat: loc.lat,
          lng: loc.lng,
          zoom: 18,
          markerKey: `loc-${loc.id}`,
          ts: Date.now(),
        });
      }

      // Admin handlers
      function handleUnlockAdmin(e) {
        e.preventDefault();
        if (pinInput.trim() === ADMIN_PIN) {
          setAdminUnlocked(true);
          setPinError("");
        } else {
          setPinError("Incorrect PIN. Default PIN is 1234.");
        }
      }

      function handleLockAdmin() {
        setAdminUnlocked(false);
        setPinInput("");
        setPinError("");
      }

      function handleAddSection(e) {
        e.preventDefault();
        const cleanName = newSectionName.trim();
        if (!cleanName || data.sections.some((s) => s.name === cleanName)) return;
        setData((prev) => ({
          ...prev,
          sections: [
            ...prev.sections,
            {
              name: cleanName,
              branch: newSectionBranch.trim() || "CSE",
              defaultRoom: newSectionRoom.trim() || "B204",
              block: newSectionBlock.trim() || "Science Block",
            },
          ],
        }));
        setNewSectionName("");
        setAdminNotice(`Added section "${cleanName}".`);
      }

      function handleDeleteSection(sectionName) {
        setData((prev) => ({
          sections: prev.sections.filter((s) => s.name !== sectionName),
          classes: prev.classes.filter((c) => c.section !== sectionName),
        }));
        setAdminNotice(`Deleted section "${sectionName}" and its scheduled classes.`);
      }

      function resetClassEditor() {
        setEditingId("");
        setFormDay("Monday");
        setFormTime(TIME_SLOTS[0]);
        setFormCode("");
        setFormSubject("");
        setFormTeacher("");
        setFormRoom(currentSectionMeta.defaultRoom || "B204");
      }

      function handleSaveClass(e) {
        e.preventDefault();
        if (!formSection) return;
        const payload = {
          section: formSection,
          day: formDay,
          time: formTime.trim(),
          code: formCode.trim(),
          subject: formSubject.trim(),
          teacher: formTeacher.trim(),
          room: formRoom.trim(),
        };
        if (editingId) {
          setData((prev) => ({
            ...prev,
            classes: prev.classes.map((c) =>
              c.id === editingId ? { ...c, ...payload } : c
            ),
          }));
          setAdminNotice(`Updated ${payload.code} (${payload.day}, ${payload.time}).`);
        } else {
          setData((prev) => ({
            ...prev,
            classes: [
              ...prev.classes,
              {
                id: "cls-" + Date.now(),
                ...payload,
                checkedIn: false,
                gps: "",
                updatedAt: "",
              },
            ],
          }));
          setAdminNotice(`Added ${payload.code} to ${payload.section}.`);
        }
        resetClassEditor();
      }

      function handleEditClass(cls) {
        setEditingId(cls.id);
        setFormSection(cls.section);
        setFormDay(cls.day);
        setFormTime(cls.time);
        setFormCode(cls.code);
        setFormSubject(cls.subject);
        setFormTeacher(cls.teacher);
        setFormRoom(cls.room);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      function handleDeleteClass(id) {
        setData((prev) => ({
          ...prev,
          classes: prev.classes.filter((c) => c.id !== id),
        }));
        if (editingId === id) resetClassEditor();
        setAdminNotice("Removed class slot.");
      }

      function handleClearAllCheckIns() {
        setData((prev) => ({
          ...prev,
          classes: prev.classes.map((c) => ({
            ...c,
            checkedIn: false,
            gps: "",
            lat: null,
            lng: null,
            gpsSource: "",
            updatedAt: "",
          })),
        }));
        setAdminNotice("Cleared all active faculty check-ins.");
      }

      function handleResetDefaultTimetable() {
        const fresh = getDefaultState();
        setData(fresh);
        setSelectedSection("Sem I - Sec L (CSE)");
        setTeacherSection("Sem I - Sec L (CSE)");
        setFormSection("Sem I - Sec L (CSE)");
        resetClassEditor();
        setAdminNotice("Restored default Sem I - Sec L (CSE) timetable.");
      }

      const adminFilteredClasses = useMemo(() => {
        return data.classes
          .filter((c) => (adminFilterSection === "ALL" ? true : c.section === adminFilterSection))
          .filter((c) => (adminFilterDay === "ALL" ? true : c.day === adminFilterDay))
          .sort((a, b) => {
            const dDiff = DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
            if (dDiff !== 0) return dDiff;
            return TIME_SLOTS.indexOf(a.time) - TIME_SLOTS.indexOf(b.time);
          });
      }, [data.classes, adminFilterSection, adminFilterDay]);

      // Build grid lookup for Weekly Grid
      const gridLookup = useMemo(() => {
        const map = {};
        const q = searchQuery.trim().toLowerCase();
        data.classes
          .filter((c) => c.section === selectedSection)
          .forEach((c) => {
            const matches =
              !q ||
              (c.code || "").toLowerCase().includes(q) ||
              (c.subject || "").toLowerCase().includes(q) ||
              (c.teacher || "").toLowerCase().includes(q) ||
              (c.room || "").toLowerCase().includes(q);
            if (matches) {
              map[`${c.day}__${c.time}`] = c;
            }
          });
        return map;
      }, [data.classes, selectedSection, searchQuery]);

      const activeTabIndex = roleTabIdsRef.current.indexOf(activeTab);


      if (!currentRole) {
        const roleOptions = [
          { id: "student", label: "Student", detail: "Student Live, Weekly Grid and Campus Map", icon: "🎓" },
          { id: "teacher", label: "Teacher", detail: "Teacher Check-In, Weekly Grid and Campus Map", icon: "👩‍🏫" },
          { id: "admin", label: "Admin", detail: "Access to all ClassPulse features", icon: "🛡️" },
        ];

        return (
          <div className="min-h-screen flex items-center justify-center px-5 py-8 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
            <div className="w-full max-w-md">
              <div className="text-center mb-8">
                <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-blue-500/15 border border-blue-300/20 flex items-center justify-center shadow-lg shadow-blue-950/30">
                  <PulseIcon className="w-9 h-9 text-blue-200" />
                </div>
                <p className="text-xs font-bold tracking-[0.22em] uppercase text-blue-200/80">Sir M. Visvesvaraya Institute of Technology</p>
                <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white font-display">ClassPulse</h1>
                <p className="mt-2 text-sm text-slate-300">Your campus, connected.</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white p-6 sm:p-8 shadow-2xl shadow-black/30">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900 font-display">Welcome back</h2>
                  <p className="mt-1 text-sm text-slate-500">Choose your role and sign in to continue.</p>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-6">
                  {roleOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => { setSelectedLoginRole(option.id); setLoginError(""); }}
                      className={`rounded-2xl border p-3 text-center transition-all ${
                        selectedLoginRole === option.id
                          ? "border-blue-800 bg-blue-50 text-blue-950 ring-2 ring-blue-800/10"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className="block text-2xl mb-1">{option.icon}</span>
                      <span className="block text-xs font-bold">{option.label}</span>
                    </button>
                  ))}
                </div>

                <p className="text-xs text-slate-500 mb-4">
                  {roleOptions.find((option) => option.id === selectedLoginRole)?.detail}
                </p>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label htmlFor="classpulse-login-id" className="block text-sm font-semibold text-slate-700 mb-1.5">Login ID</label>
                    <input
                      id="classpulse-login-id"
                      type="text"
                      autoComplete="username"
                      value={loginId}
                      onChange={(event) => setLoginId(event.target.value)}
                      placeholder={demoAccounts[selectedLoginRole]}
                      required
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-800 focus:ring-4 focus:ring-blue-800/10"
                    />
                  </div>
                  <div>
                    <label htmlFor="classpulse-login-password" className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
                    <input
                      id="classpulse-login-password"
                      type="password"
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(event) => setLoginPassword(event.target.value)}
                      placeholder="Enter your password"
                      required
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-800 focus:ring-4 focus:ring-blue-800/10"
                    />
                  </div>

                  {loginError && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                      {loginError}
                    </div>
                  )}

                  <button type="submit" className="w-full rounded-xl bg-blue-950 hover:bg-blue-900 active:scale-[0.99] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-950/20 transition">
                    Sign in
                  </button>
                </form>

                <div className="mt-5 rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Demo access</p>
                  <div className="space-y-1 text-xs text-slate-600">
                    <p>Student: <span className="font-mono font-semibold">student01</span></p>
                    <p>Teacher: <span className="font-mono font-semibold">teacher01</span></p>
                    <p>Admin: <span className="font-mono font-semibold">admin01</span></p>
                    <p>Password: <span className="font-mono font-semibold">12345678</span></p>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-xs text-slate-400">ClassPulse · Campus Management</p>
            </div>
          </div>
        );
      }

      return (
        <div className="min-h-screen flex flex-col">
          {/* TOP HEADER BAR: WhatsApp-Green Institute Brand — Indigo Pill Tabs — Primary CTA */}
          <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 lg:gap-8">
              {/* Zone 1: Top-Left Institute Branding */}
              <button
                type="button"
                onClick={() => switchTab(currentRole === "teacher" ? "grid" : "student")}
                className="text-left shrink-0 max-w-[260px] sm:max-w-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg py-0.5"
              >
                <div className="font-display text-[11px] sm:text-xs font-extrabold tracking-tight leading-tight text-[#15803d]">
                  SIR M. VISVESVARAYA INSTITUTE OF TECHNOLOGY, BENGALURU
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-slate-600">
                  <PulseIcon className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />
                  <span className="truncate">ClassPulse — Live Classroom Tracker</span>
                </div>
              </button>

              {/* Zone 2: Pill-Style Center Navigation */}
              <nav className="hidden sm:flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1" aria-label="Primary sections">
                {visibleTabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchTab(tab.id)}
                      className={`px-3.5 py-2 text-xs sm:text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isActive
                          ? "bg-blue-50 text-blue-700 font-semibold"
                          : "text-slate-600 font-medium hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              {/* Current role and logout */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-950 capitalize">
                  {currentRole} view
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Log out
                </button>
              </div>
            </div>
          </header>

          {/* SECONDARY CONTEXT BAR */}
          <div className="bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 mr-1">
                  <label htmlFor="globalSectionSelect" className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                    Section
                  </label>
                  <select
                    id="globalSectionSelect"
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {data.sections.length ? (
                      data.sections.map((s) => (
                        <option key={s.name} value={s.name}>
                          {s.name}
                        </option>
                      ))
                    ) : (
                      <option value="">No sections configured</option>
                    )}
                  </select>
                </div>

                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/80 whitespace-nowrap">
                  Sir MVIT, Bengaluru
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/80 whitespace-nowrap">
                  Branch: {currentSectionMeta.branch}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-800 border border-blue-200/80 whitespace-nowrap">
                  Default Room: <span className="font-mono font-semibold ml-1">{currentSectionMeta.defaultRoom}</span>
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/80 whitespace-nowrap">
                  {currentSectionMeta.block}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-slate-100 text-slate-800 border border-slate-200/80 tabular-nums whitespace-nowrap">
                  {nowClock}
                </span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto ml-auto">
                <div className="relative w-full sm:w-72">
                  <SearchIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter code, subject, faculty, room..."
                    className="w-full border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs sm:text-sm bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg whitespace-nowrap shrink-0"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* SWIPEABLE GPU-ACCELERATED MAIN VIEWPORT */}
          <div
            ref={swipeViewportRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            className="flex-1 swipe-viewport"
          >
            <main
              ref={swipeStageRef}
              className="swipe-stage max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 sm:pb-6 space-y-6"
            >
              {/* Subtle Swipe Progress Indicator Bar */}
              <div className="flex items-center justify-between gap-4 text-[11px] text-slate-500">
                <span className="truncate">
                  Swipe left or right to switch dashboards ({activeTabIndex + 1} / {roleTabIdsRef.current.length}: {visibleTabs[activeTabIndex]?.label})
                </span>
                <div className="flex items-center gap-1.5 shrink-0" aria-label="Dashboard page indicator">
                  {visibleTabs.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => switchTab(t.id)}
                      title={t.label}
                      className={`h-1.5 rounded-full transition-all ${
                        activeTab === t.id ? "w-5 bg-blue-600" : "w-1.5 bg-slate-300 hover:bg-slate-400"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* ==================== 1. STUDENT LIVE VIEW ==================== */}
              {activeTab === "student" && (
                <div className="space-y-6">
                  {/* 4 Clean Top KPI Cards with Soft Icon Badges */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">Scheduled Periods ({selectedDay})</p>
                        <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums">
                          {dayClasses.length}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">09:00 AM – 04:20 PM</p>
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <CalendarIcon className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">Faculty Checked In</p>
                        <p className="mt-1.5 font-display text-2xl font-bold text-emerald-700 tabular-nums">
                          {checkedInTodayList.length} / {dayClasses.length}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {checkedInSectionList.length} active across full week
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircleIcon className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">Home Classroom</p>
                        <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                          {currentSectionMeta.defaultRoom}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Labs in NB413 · Tue CAED in M202
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                        <BuildingIcon className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">
                          {currentOrNextSlot ? currentOrNextSlot.label : "Current Period"}
                        </p>
                        <p className="mt-1.5 font-display text-base font-bold text-slate-900 truncate">
                          {currentOrNextSlot ? `${currentOrNextSlot.slot.code}` : "No classes"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 truncate">
                          {currentOrNextSlot
                            ? `${currentOrNextSlot.slot.room} · ${currentOrNextSlot.slot.time}`
                            : "Select another day or section"}
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <ClockIcon className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {/* Side-by-Side Equal-Height Cards: Live Campus Mini-Map Preview + Current Live Class Status */}
                  {miniMapCheckedIn.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                      {/* Left Card: Live Campus Mini-Map Preview */}
                      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
                          <div>
                            <h2 className="font-display text-sm font-bold text-slate-900">
                              Live Campus Mini-Map Preview — Sir MVIT
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {miniMapCheckedIn.length} checked-in {miniMapCheckedIn.length === 1 ? "class" : "classes"} pinned at 13.1510° N, 77.6094° E
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => switchTab("map")}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                          >
                            Open Full Campus Map
                          </button>
                        </div>
                        <div className="p-4 flex-1 flex flex-col">
                          <div className="flex-1 min-h-[260px]">
                            <LeafletCampusMap
                              heightClass="h-64 lg:h-full min-h-[260px]"
                              checkedInClasses={miniMapCheckedIn}
                              filterMode="all"
                              centerOverride={miniMapCenter}
                              isMini={true}
                              onOpenFullMap={() => switchTab("map")}
                              transitionNonce={tabTransitionNonce}
                            />
                          </div>
                        </div>
                      </section>

                      {/* Right Card: Current Live Class Status */}
                      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
                          <h2 className="font-display text-sm font-bold text-slate-900">
                            Current Live Class Status
                          </h2>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                            {miniMapCheckedIn.length} Live
                          </span>
                        </div>
                        <div className="p-4 flex-1 space-y-3 overflow-y-auto max-h-[340px]">
                          {miniMapCheckedIn.map((cls) => {
                            const coords = getClassCoordinates(cls);
                            const meta = getLivePinMeta(cls);
                            return (
                              <div
                                key={cls.id}
                                className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 space-y-2.5"
                              >
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: meta.color }}>
                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: meta.color }} />
                                    {meta.label}
                                  </span>
                                  <span className="font-mono text-slate-500 tabular-nums">
                                    {cls.updatedAt || "Just now"}
                                  </span>
                                </div>
                                <div>
                                  <p className="text-xs font-mono font-semibold text-blue-700">
                                    {cls.code} · {cls.day} ({cls.time})
                                  </p>
                                  <p className="text-sm font-bold text-slate-900 leading-snug mt-0.5">
                                    {cls.subject}
                                  </p>
                                  <p className="text-xs text-slate-600 mt-1">
                                    Faculty: <span className="font-medium text-slate-900">{cls.teacher}</span>
                                  </p>
                                  <p className="text-xs text-slate-600">
                                    Room: <span className="font-mono font-semibold text-slate-900">{cls.room}</span>
                                    <span className="mx-1.5 text-slate-300">·</span>
                                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                      {formatLatLng(coords.lat, coords.lng)}
                                    </span>
                                  </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                  <button
                                    type="button"
                                    onClick={() => focusMapOnClass(cls)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap"
                                  >
                                    Locate Pin
                                  </button>
                                  <a
                                    href={buildGoogleMapsWalkUrl(coords.lat, coords.lng)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap"
                                  >
                                    Navigate / Directions
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="font-display text-sm font-bold text-slate-900">
                          No Active Faculty Check-Ins Yet
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Once a faculty member checks in with live or simulated GPS, the Sir MVIT mini-map preview and live location card will appear here.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchTab("teacher")}
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap"
                      >
                        + Faculty Check-In
                      </button>
                    </div>
                  )}

                  {/* Day Selector Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                      {DAYS.map((day) => {
                        const active = selectedDay === day;
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => setSelectedDay(day)}
                            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                              active
                                ? "bg-white text-blue-700 shadow-sm"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => switchTab("map")}
                        className="text-xs font-semibold text-slate-700 hover:text-slate-900 hover:underline whitespace-nowrap shrink-0"
                      >
                        Open Sir MVIT Campus Map
                      </button>
                      <button
                        type="button"
                        onClick={() => switchTab("grid")}
                        className="text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline whitespace-nowrap shrink-0"
                      >
                        Open Full Monday–Friday Grid
                      </button>
                    </div>
                  </div>

                  {/* Live Class List */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
                      <h2 className="font-display text-sm font-bold text-slate-900">
                        {selectedDay} Live Classroom Schedule — {selectedSection}
                      </h2>
                      <span className="text-xs text-slate-500 tabular-nums">
                        Tea Break: 10:50–11:00 · Lunch Break: 11:55–12:40
                      </span>
                    </div>

                    {dayClasses.length === 0 ? (
                      <div className="p-10 text-center space-y-3">
                        <p className="text-sm text-slate-600">
                          No classes match your filter for {selectedDay} in {selectedSection}.
                        </p>
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
                          >
                            Reset Search Filter
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200">
                        {dayClasses.map((cls) => {
                          const isSpecialRoom =
                            cls.room &&
                            cls.room !== currentSectionMeta.defaultRoom &&
                            !cls.room.includes(currentSectionMeta.defaultRoom);
                          const isLiveNow = isSlotCurrentlyActive(cls.time, selectedDay);

                          return (
                            <div
                              key={cls.id}
                              className={`p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                                cls.checkedIn ? "bg-emerald-50/35" : "hover:bg-slate-50/80"
                              }`}
                            >
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="font-mono font-semibold text-slate-700 tabular-nums">
                                    {cls.time}
                                  </span>
                                  <span aria-hidden="true" className="text-slate-300">·</span>
                                  <span className="font-mono font-semibold text-blue-700">
                                    {cls.code}
                                  </span>
                                  {cls.checkedIn ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                                      Checked In{cls.updatedAt ? ` · ${cls.updatedAt}` : ""}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200/70">
                                      Scheduled
                                    </span>
                                  )}
                                  {isLiveNow && (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
                                      Current Period
                                    </span>
                                  )}
                                </div>

                                <h3 className="font-display text-base font-bold text-slate-900">
                                  {cls.subject}
                                </h3>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                                  <span>
                                    Faculty: <span className="font-medium text-slate-900">{cls.teacher}</span>
                                  </span>
                                  {cls.gps && (
                                    <>
                                      <span aria-hidden="true" className="text-slate-300">·</span>
                                      <span className="font-mono text-slate-600 tabular-nums">
                                        GPS: {cls.gps}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                                <div className="md:text-right mr-2">
                                  <p className="text-[11px] font-medium text-slate-500">Room</p>
                                  <p
                                    className={`font-mono text-lg font-bold tabular-nums ${
                                      isSpecialRoom ? "text-blue-700" : "text-slate-900"
                                    }`}
                                  >
                                    {cls.room}
                                  </p>
                                </div>

                                {cls.checkedIn && (
                                  <button
                                    type="button"
                                    onClick={() => focusMapOnClass(cls)}
                                    className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 transition-colors whitespace-nowrap shrink-0"
                                  >
                                    Pin on Map
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => jumpToTeacherCheckIn(cls)}
                                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0"
                                >
                                  {cls.checkedIn ? "Update" : "Check In"}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Course & Faculty Reference Table */}
                  <CourseReferenceTable />
                </div>
              )}

              {/* ==================== 2. WEEKLY GRID VIEW ==================== */}
              {activeTab === "grid" && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900">
                          Weekly Timetable Grid — {selectedSection}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Monday to Friday · Room {currentSectionMeta.defaultRoom} ({currentSectionMeta.block}) · Click any slot to check in or update location
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-medium">
                          <span className="w-2 h-2 rounded-full bg-blue-600" />
                          Theory (B204)
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                          <span className="w-2 h-2 rounded-full bg-emerald-600" />
                          NB413 Labs
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-medium">
                          <span className="w-2 h-2 rounded-full bg-amber-600" />
                          M202 CAED
                        </span>
                      </div>
                    </div>

                    <div className="overflow-x-auto" data-no-swipe="true">
                      <table className="w-full text-left border-collapse min-w-[1080px]">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="py-3 px-3 text-xs font-semibold text-slate-600 w-28 border-r border-slate-200">
                              Day / Time
                            </th>
                            {TIME_SLOTS.map((slot, i) => (
                              <React.Fragment key={slot}>
                                <th className="py-3 px-3 text-xs font-mono font-semibold text-slate-700 tabular-nums border-r border-slate-200 last:border-r-0">
                                  {slot}
                                </th>
                                {i === 1 && (
                                  <th className="py-3 px-2 text-[11px] font-semibold text-slate-500 text-center bg-slate-100 border-r border-slate-200 w-12">
                                    Tea
                                  </th>
                                )}
                                {i === 2 && (
                                  <th className="py-3 px-2 text-[11px] font-semibold text-slate-500 text-center bg-slate-100 border-r border-slate-200 w-14">
                                    Lunch
                                  </th>
                                )}
                              </React.Fragment>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {DAYS.map((day) => (
                            <tr key={day} className="align-top">
                              <td className="py-3.5 px-3 font-display text-xs font-bold text-slate-900 bg-slate-50/70 border-r border-slate-200 whitespace-nowrap">
                                {day}
                              </td>
                              {TIME_SLOTS.map((slot, i) => {
                                const cls = gridLookup[`${day}__${slot}`];
                                const catStyle = cls ? getGridSlotCategoryStyle(cls) : null;

                                return (
                                  <React.Fragment key={slot}>
                                    <td className="p-2 border-r border-slate-200 last:border-r-0 bg-white">
                                      {cls ? (
                                        <button
                                          type="button"
                                          onClick={() => jumpToTeacherCheckIn(cls)}
                                          className={`w-full text-left p-2.5 rounded-lg border transition-colors space-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${catStyle.card}`}
                                        >
                                          <div className="flex items-center justify-between gap-1.5">
                                            <span className={`font-mono text-[11px] font-semibold leading-tight ${catStyle.codeText}`}>
                                              {cls.code}
                                            </span>
                                            <span
                                              className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded tabular-nums shrink-0 ${catStyle.roomBadge}`}
                                            >
                                              {cls.room}
                                            </span>
                                          </div>
                                          <p className="text-xs font-semibold text-slate-900 leading-snug">
                                            {cls.subject}
                                          </p>
                                          <p className="text-[11px] text-slate-600 leading-snug">
                                            {cls.teacher}
                                          </p>
                                          <div className="pt-0.5">
                                            {cls.checkedIn ? (
                                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                                                Checked In · {cls.updatedAt}
                                              </span>
                                            ) : (
                                              <span className="text-[11px] font-medium text-slate-500">
                                                Scheduled
                                              </span>
                                            )}
                                          </div>
                                        </button>
                                      ) : (
                                        <div className="p-2.5 text-[11px] text-slate-400">
                                          {searchQuery ? "Filtered out" : "—"}
                                        </div>
                                      )}
                                    </td>
                                    {i === 1 && (
                                      <td className="bg-slate-100/90 border-r border-slate-200 text-center align-middle text-[10px] text-slate-500 font-medium px-1">
                                        10:50
                                        <br />
                                        11:00
                                      </td>
                                    )}
                                    {i === 2 && (
                                      <td className="bg-slate-100/90 border-r border-slate-200 text-center align-middle text-[10px] text-slate-500 font-medium px-1">
                                        11:55
                                        <br />
                                        12:40
                                      </td>
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== 3. CAMPUS MAP VIEW ==================== */}
              {activeTab === "map" && (
                <div className="space-y-5">
                  {/* Map Header & Filter Controls */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 sm:px-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-base font-bold text-slate-900">
                        Sir M. Visvesvaraya Institute of Technology (Sir MVIT), Bengaluru — Campus Map
                      </h2>
                      <div className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-2">
                        <span className="font-mono tabular-nums text-slate-700">
                          13.1510° N, 77.6094° E
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Zoom 17</span>
                        <span aria-hidden="true">·</span>
                        <span>OpenStreetMap + Leaflet.js</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 font-semibold">
                          {allCheckedInClasses.length} Live Check-In{allCheckedInClasses.length === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                        {[
                          { id: "all", label: "All Pins" },
                          { id: "live", label: "Live Check-Ins" },
                          { id: "campus", label: "Campus Blocks" },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setMapFilter(opt.id)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                              mapFilter === opt.id
                                ? "bg-white text-blue-700 shadow-sm"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setMapFocus({
                            lat: SIR_MVIT_CENTER.lat,
                            lng: SIR_MVIT_CENTER.lng,
                            zoom: SIR_MVIT_CENTER.zoom,
                            ts: Date.now(),
                          })
                        }
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
                      >
                        Center Sir MVIT
                      </button>
                    </div>
                  </div>

                  {/* Compact Color-Dot Legend Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { dot: "bg-emerald-600", label: "In Session Now" },
                      { dot: "bg-teal-600", label: "Live Browser GPS" },
                      { dot: "bg-amber-600", label: "Campus / Simulated Pin" },
                      { dot: "bg-blue-700", label: "Science Block (B204)" },
                      { dot: "bg-slate-600", label: "Main / Mech Block (M202)" },
                      { dot: "bg-sky-700", label: "New Block / Labs (NB413)" },
                      { dot: "bg-blue-700", label: "Library" },
                    ].map((item) => (
                      <span
                        key={item.label}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white border border-slate-200 text-slate-700 whitespace-nowrap"
                      >
                        <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                        <span>{item.label}</span>
                      </span>
                    ))}
                  </div>

                  {/* Map + Right Sidebar Split Layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-8">
                      <LeafletCampusMap
                        heightClass="h-[520px] lg:h-[600px]"
                        checkedInClasses={allCheckedInClasses}
                        filterMode={mapFilter}
                        focusTarget={mapFocus}
                        transitionNonce={tabTransitionNonce}
                      />
                    </div>

                    <aside className="lg:col-span-4 space-y-5">
                      {/* Live Checked-In Faculty Directory */}
                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
                          <h3 className="font-display text-sm font-bold text-slate-900">
                            Live Teacher Check-Ins ({allCheckedInClasses.length})
                          </h3>
                          <button
                            type="button"
                            onClick={() => switchTab("teacher")}
                            className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                          >
                            + Check In
                          </button>
                        </div>

                        {allCheckedInClasses.length === 0 ? (
                          <div className="p-5 text-center space-y-2.5">
                            <p className="text-xs text-slate-500">
                              No faculty check-ins are active right now. Perform a Teacher Check-In to drop a live pin on the map.
                            </p>
                            <button
                              type="button"
                              onClick={() => switchTab("teacher")}
                              className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
                            >
                              Open Teacher Check-In
                            </button>
                          </div>
                        ) : (
                          <div className="divide-y divide-slate-200 max-h-72 overflow-y-auto">
                            {allCheckedInClasses.map((cls) => {
                              const coords = getClassCoordinates(cls);
                              const meta = getLivePinMeta(cls);
                              return (
                                <div key={cls.id} className="p-3.5 space-y-2 hover:bg-slate-50/70">
                                  <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="font-semibold" style={{ color: meta.color }}>
                                      {meta.label}
                                    </span>
                                    <span className="font-mono text-slate-500 tabular-nums">
                                      {cls.updatedAt || "Just now"}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-slate-900 leading-snug">
                                      {cls.subject}
                                    </p>
                                    <p className="text-xs text-slate-600 mt-0.5">
                                      {cls.teacher} · Room{" "}
                                      <span className="font-mono font-semibold text-slate-900">
                                        {cls.room}
                                      </span>
                                    </p>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                      {cls.day} · {cls.time}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 pt-0.5">
                                    <button
                                      type="button"
                                      onClick={() => focusMapOnClass(cls)}
                                      className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                                    >
                                      Focus Pin
                                    </button>
                                    <a
                                      href={buildGoogleMapsWalkUrl(coords.lat, coords.lng)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                                    >
                                      Navigate / Directions
                                    </a>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Key Campus Locations */}
                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                          <h3 className="font-display text-sm font-bold text-slate-900">
                            Key Campus Locations
                          </h3>
                        </div>
                        <div className="divide-y divide-slate-200">
                          {CAMPUS_LOCATIONS.map((loc) => (
                            <div key={loc.id} className="p-3.5 space-y-2 hover:bg-slate-50/70">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-sm font-bold text-slate-900">
                                    {loc.name}
                                  </p>
                                  <p className="text-xs text-slate-600 mt-0.5">
                                    {loc.description}
                                  </p>
                                </div>
                                <span
                                  className="font-mono text-xs font-bold shrink-0"
                                  style={{ color: loc.color }}
                                >
                                  {loc.shortCode}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                  {formatLatLng(loc.lat, loc.lng)}
                                </span>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => focusMapOnLocation(loc)}
                                    className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                                  >
                                    View
                                  </button>
                                  <a
                                    href={buildGoogleMapsWalkUrl(loc.lat, loc.lng)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                                  >
                                    Directions
                                  </a>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </aside>
                  </div>
                </div>
              )}

              {/* ==================== 4. TEACHER CHECK-IN ==================== */}
              {activeTab === "teacher" && (
                <div className="max-w-2xl mx-auto">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                    <div className="border-b border-slate-200 pb-4 flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-display text-lg font-bold text-slate-900">
                          Teacher Live Check-In
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Check your classroom with GPS or a demo location. Updates appear on the map and timetable.
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <MapPinIcon className="w-4 h-4" />
                      </div>
                    </div>

                    <form onSubmit={handleTeacherSubmit} className="space-y-5">
                      {/* Step 1: Class Slot */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-bold text-blue-700">
                          Step 1. Select Section, Day &amp; Period
                        </h3>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                              Section
                            </label>
                            <select
                              value={teacherSection}
                              onChange={(e) => setTeacherSection(e.target.value)}
                              required
                              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                            >
                              {data.sections.map((s) => (
                                <option key={s.name} value={s.name}>
                                  {s.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                              Day
                            </label>
                            <select
                              value={teacherDay}
                              onChange={(e) => setTeacherDay(e.target.value)}
                              required
                              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                            >
                              {DAYS.map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Time Slot &amp; Subject
                          </label>
                          <select
                            value={teacherClassId}
                            onChange={(e) => handleTeacherClassSelect(e.target.value)}
                            required
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                          >
                            {teacherAvailableClasses.length === 0 ? (
                              <option value="">No slots scheduled for this day</option>
                            ) : (
                              teacherAvailableClasses.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.time} — {c.code} ({c.subject})
                                </option>
                              ))
                            )}
                          </select>
                        </div>
                      </div>

                      {/* Step 2: Faculty & Room */}
                      <div className="space-y-3 pt-2 border-t border-slate-200">
                        <h3 className="text-xs font-bold text-blue-700">
                          Step 2. Confirm Faculty &amp; Classroom
                        </h3>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                              Faculty Name
                            </label>
                            <input
                              type="text"
                              required
                              value={teacherNameInput}
                              onChange={(e) => setTeacherNameInput(e.target.value)}
                              placeholder="e.g., Mr. Srinivas K"
                              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                              Room Number
                            </label>
                            <input
                              type="text"
                              required
                              value={teacherRoomInput}
                              onChange={(e) => setTeacherRoomInput(e.target.value)}
                              placeholder="e.g., B204, M202, NB413"
                              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Step 3: GPS Verification Status Box */}
                      <div className="space-y-3 pt-2 border-t border-slate-200">
                        <h3 className="text-xs font-bold text-blue-700">
                          Step 3. GPS Verification Status (Sir MVIT)
                        </h3>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <p className="text-xs font-semibold text-slate-800">
                                {teacherGps ? "Coordinates Ready for Live Pin" : "Waiting for GPS Capture"}
                              </p>
                              <p className="text-xs font-mono text-slate-600 tabular-nums break-all">
                                {teacherGps
                                  ? teacherGps
                                  : "Auto-pins room block on check-in, or capture live GPS below"}
                              </p>
                            </div>
                            {teacherGps && (
                              <button
                                type="button"
                                onClick={handleClearGpsInput}
                                className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 shrink-0"
                              >
                                Clear GPS
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handleUseLiveBrowserGps}
                              disabled={isLocatingGps}
                              className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:bg-slate-400 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              {isLocatingGps ? "Locating via Browser GPS..." : "Use My Live GPS"}
                            </button>
                            <button
                              type="button"
                              onClick={handleSimulateGPS}
                              className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              Simulate Campus GPS
                            </button>
                          </div>

                          {gpsErrorMsg && (
                            <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                              {gpsErrorMsg}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="submit"
                          disabled={!teacherClassId}
                          className="flex-1 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold text-sm transition-colors whitespace-nowrap"
                        >
                          Check In &amp; Update Live Map
                        </button>
                        <button
                          type="button"
                          onClick={handleResetSingleCheckIn}
                          disabled={!teacherClassId}
                          className="py-2.5 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors whitespace-nowrap"
                        >
                          Clear Check-In
                        </button>
                      </div>

                      {teacherFeedback && (
                        <div className="border border-emerald-200 bg-emerald-50 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs font-medium text-emerald-900">
                            {teacherFeedback}
                          </p>
                          <div className="flex items-center gap-3 shrink-0">
                            <button
                              type="button"
                              onClick={() => switchTab("map")}
                              className="text-xs font-semibold text-blue-700 underline hover:text-blue-900 whitespace-nowrap"
                            >
                              View on Campus Map
                            </button>
                          </div>
                        </div>
                      )}
                    </form>
                  </div>
                </div>
              )}

              {/* ==================== 5. ADMIN SETUP (PIN: 1234) ==================== */}
              {activeTab === "admin" && (
                <div className="space-y-6">
                  {false ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-md mx-auto text-center space-y-5">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                        <LockIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-lg font-bold text-slate-900">
                          Private Admin Setup
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Enter PIN to manage sections, rooms, and timetable slots (Sign in with an Admin account to continue)
                        </p>
                      </div>
                      <form onSubmit={handleUnlockAdmin} className="space-y-3">
                        <input
                          type="password"
                          inputMode="numeric"
                          value={pinInput}
                          onChange={(e) => setPinInput(e.target.value)}
                          placeholder="Enter 4-digit PIN"
                          required
                          className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-center font-mono tracking-widest text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                        <button
                          type="submit"
                          className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                        >
                          Unlock Admin Panel
                        </button>
                        {pinError && (
                          <p className="text-xs font-medium text-red-600">{pinError}</p>
                        )}
                      </form>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Centered max-w-2xl Admin Control & Step Cards */}
                      <div className="max-w-2xl mx-auto space-y-6">
                        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <h2 className="font-display text-lg font-bold text-slate-900">
                              Admin Timetable &amp; Section Manager
                            </h2>
                            <p className="text-xs text-slate-500">
                              All edits persist automatically in browser LocalStorage.
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handleClearAllCheckIns}
                              className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap"
                            >
                              Clear Check-Ins
                            </button>
                            <button
                              type="button"
                              onClick={handleResetDefaultTimetable}
                              className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap"
                            >
                              Reset Sem I - Sec L
                            </button>
                            <button
                              type="button"
                              onClick={handleLockAdmin}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap"
                            >
                              Lock Admin
                            </button>
                          </div>
                        </div>

                        {adminNotice && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 flex items-center justify-between gap-3">
                            <p className="text-xs font-medium text-blue-900">{adminNotice}</p>
                            <button
                              type="button"
                              onClick={() => setAdminNotice("")}
                              className="text-xs font-semibold text-blue-700 hover:underline"
                            >
                              Dismiss
                            </button>
                          </div>
                        )}

                        {/* Step 1: Manage Sections */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                          <div className="border-b border-slate-200 pb-3">
                            <p className="text-xs font-bold text-blue-700">Step 1. Manage Sections</p>
                            <h3 className="font-display text-sm font-bold text-slate-900 mt-0.5">
                              Department Sections &amp; Home Classrooms
                            </h3>
                          </div>
                          <form onSubmit={handleAddSection} className="space-y-3">
                            <div className="grid sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                required
                                value={newSectionName}
                                onChange={(e) => setNewSectionName(e.target.value)}
                                placeholder="e.g., Sem I - Sec M (CSE)"
                                className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                              />
                              <input
                                type="text"
                                value={newSectionRoom}
                                onChange={(e) => setNewSectionRoom(e.target.value)}
                                placeholder="Default Room (e.g., B204)"
                                className="border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                              />
                            </div>
                            <div className="grid sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={newSectionBranch}
                                onChange={(e) => setNewSectionBranch(e.target.value)}
                                placeholder="Branch (e.g., CSE)"
                                className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                              />
                              <input
                                type="text"
                                value={newSectionBlock}
                                onChange={(e) => setNewSectionBlock(e.target.value)}
                                placeholder="Block (e.g., Science Block)"
                                className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                              />
                            </div>
                            <button
                              type="submit"
                              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                            >
                              Add Section
                            </button>
                          </form>

                          <ul className="divide-y divide-slate-200 text-sm border-t border-slate-200 pt-2">
                            {data.sections.length === 0 ? (
                              <li className="py-3 text-xs text-slate-400">No sections configured.</li>
                            ) : (
                              data.sections.map((sec) => (
                                <li
                                  key={sec.name}
                                  className="py-2.5 flex items-center justify-between gap-3"
                                >
                                  <div>
                                    <p className="font-semibold text-slate-900 text-sm">{sec.name}</p>
                                    <p className="text-xs text-slate-500">
                                      {sec.branch} · Room {sec.defaultRoom} · {sec.block}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSection(sec.name)}
                                    className="text-xs font-semibold text-red-600 hover:underline shrink-0"
                                  >
                                    Delete
                                  </button>
                                </li>
                              ))
                            )}
                          </ul>
                        </div>

                        {/* Step 2: Add / Edit Class Slot */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                          <div className="border-b border-slate-200 pb-3">
                            <p className="text-xs font-bold text-blue-700">Step 2. Timetable Slot Editor</p>
                            <h3 className="font-display text-sm font-bold text-slate-900 mt-0.5">
                              {editingId ? "Edit Timetable Slot" : "Add Timetable Slot"}
                            </h3>
                          </div>
                          <form onSubmit={handleSaveClass} className="space-y-3">
                            <div className="grid sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  Section
                                </label>
                                <select
                                  value={formSection}
                                  onChange={(e) => setFormSection(e.target.value)}
                                  required
                                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                                >
                                  {data.sections.map((s) => (
                                    <option key={s.name} value={s.name}>
                                      {s.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  Day
                                </label>
                                <select
                                  value={formDay}
                                  onChange={(e) => setFormDay(e.target.value)}
                                  required
                                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                                >
                                  {DAYS.map((d) => (
                                    <option key={d} value={d}>
                                      {d}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  Time Slot
                                </label>
                                <select
                                  value={formTime}
                                  onChange={(e) => setFormTime(e.target.value)}
                                  required
                                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                                >
                                  {TIME_SLOTS.map((t) => (
                                    <option key={t} value={t}>
                                      {t}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  Subject Code
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={formCode}
                                  onChange={(e) => setFormCode(e.target.value)}
                                  placeholder="e.g., 1BMATS101"
                                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                Course Title
                              </label>
                              <input
                                type="text"
                                required
                                value={formSubject}
                                onChange={(e) => setFormSubject(e.target.value)}
                                placeholder="e.g., Calculus and Linear Algebra"
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                              />
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  Faculty Name
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={formTeacher}
                                  onChange={(e) => setFormTeacher(e.target.value)}
                                  placeholder="e.g., Mr. Srinivas K"
                                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  Room
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={formRoom}
                                  onChange={(e) => setFormRoom(e.target.value)}
                                  placeholder="e.g., B204"
                                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="submit"
                                className="flex-1 py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                              >
                                {editingId ? "Update Class Slot" : "Save Class Slot"}
                              </button>
                              {editingId && (
                                <button
                                  type="button"
                                  onClick={resetClassEditor}
                                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </form>
                        </div>
                      </div>

                      {/* Step 3: All Timetable Classes Table */}
                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold text-blue-700">Step 3. Timetable Entries</p>
                            <h3 className="font-display text-sm font-bold text-slate-900">
                              All Timetable Entries ({adminFilteredClasses.length})
                            </h3>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={adminFilterSection}
                              onChange={(e) => setAdminFilterSection(e.target.value)}
                              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                            >
                              <option value="ALL">All Sections</option>
                              {data.sections.map((s) => (
                                <option key={s.name} value={s.name}>
                                  {s.name}
                                </option>
                              ))}
                            </select>
                            <select
                              value={adminFilterDay}
                              onChange={(e) => setAdminFilterDay(e.target.value)}
                              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                            >
                              <option value="ALL">All Days</option>
                              {DAYS.map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="overflow-x-auto" data-no-swipe="true">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                                <th className="py-2.5 px-4 font-semibold">Day</th>
                                <th className="py-2.5 px-4 font-semibold">Time</th>
                                <th className="py-2.5 px-4 font-semibold">Code</th>
                                <th className="py-2.5 px-4 font-semibold">Course Title</th>
                                <th className="py-2.5 px-4 font-semibold">Faculty</th>
                                <th className="py-2.5 px-4 font-semibold">Room</th>
                                <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                              {adminFilteredClasses.length === 0 ? (
                                <tr>
                                  <td colSpan="7" className="py-8 text-center text-slate-400">
                                    No timetable slots match the selected filters.
                                  </td>
                                </tr>
                              ) : (
                                adminFilteredClasses.map((cls) => (
                                  <tr key={cls.id} className="hover:bg-slate-50/80">
                                    <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                                      {cls.day}
                                    </td>
                                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                                      {cls.time}
                                    </td>
                                    <td className="py-2.5 px-4 font-mono font-semibold text-blue-700 whitespace-nowrap">
                                      {cls.code}
                                    </td>
                                    <td className="py-2.5 px-4 font-medium text-slate-900">
                                      {cls.subject}
                                    </td>
                                    <td className="py-2.5 px-4 text-slate-600">
                                      {cls.teacher}
                                    </td>
                                    <td className="py-2.5 px-4 font-mono font-semibold text-slate-800 whitespace-nowrap">
                                      {cls.room}
                                    </td>
                                    <td className="py-2.5 px-4 text-right whitespace-nowrap space-x-3">
                                      <button
                                        type="button"
                                        onClick={() => handleEditClass(cls)}
                                        className="font-semibold text-blue-700 hover:underline"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteClass(cls.id)}
                                        className="font-semibold text-red-600 hover:underline"
                                      >
                                        Delete
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </main>
          </div>
          <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-around border-t border-slate-200 bg-white/95 backdrop-blur-lg px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,23,42,0.08)] sm:hidden" aria-label="Mobile navigation">
            {visibleTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold ${
                  activeTab === tab.id ? "text-blue-950" : "text-slate-500"
                }`}
              >
                <span className={`h-1 w-6 rounded-full ${activeTab === tab.id ? "bg-blue-950" : "bg-transparent"}`} />
                <span className="truncate max-w-full">{tab.id === "student" ? "Live" : tab.id === "grid" ? "Weekly" : tab.id === "map" ? "Map" : tab.id === "teacher" ? "Check-In" : "Admin"}</span>
              </button>
            ))}
          </nav>
        </div>
      );
    }

    function CourseReferenceTable() {
      return (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Sem I - Sec L (CSE) Course &amp; Faculty Directory
            </h3>
            <span className="text-xs text-slate-500">
              Science Block · Default Classroom B204
            </span>
          </div>
          <div className="overflow-x-auto" data-no-swipe="true">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/40">
                  <th className="py-2.5 px-5 font-semibold">Subject Code</th>
                  <th className="py-2.5 px-5 font-semibold">Course Title</th>
                  <th className="py-2.5 px-5 font-semibold">Faculty</th>
                  <th className="py-2.5 px-5 font-semibold text-right">Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {COURSE_CATALOG.map((item) => (
                  <tr key={item.code} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-5 font-mono font-semibold text-blue-700 whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="py-2.5 px-5 font-medium text-slate-900">
                      {item.title}
                    </td>
                    <td className="py-2.5 px-5 text-slate-600">{item.faculty}</td>
                    <td className="py-2.5 px-5 font-mono font-semibold text-slate-800 text-right whitespace-nowrap">
                      {item.defaultRoom}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    }
    export default App;
