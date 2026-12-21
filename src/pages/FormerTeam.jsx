import { useState } from 'react';
import formerFaculty from '../data/formerFaculty.js';
import {
  formerObs2025_26,
  formerObs2024_25,
  formerObsBefore2024,
} from '../data/formerBearers.js';
import SectionTitle from '../components/SectionTitle.jsx';
import VintageScrapbook from '../components/VintageScrapBook.jsx';
import VintageDropdownStepper from '../components/VintageDropdownStepper.jsx';
import './FormerTeam.css';

const OB_BOOKS = [
  {
    id: '2025-26',
    label: '2025–26',
    albumTitle: 'Office Bearers · 2025–26',
    albumCode: 'Full Executive & Domain Secretariat · 2025–2026',
    items: formerObs2025_26,
    mode: 'fullTeam',
  },
  {
    id: '2024-25',
    label: '2024–25',
    albumTitle: 'Office Bearers · 2024–25',
    albumCode: 'Full Executive & Domain Secretariat · 2024–2025',
    items: formerObs2024_25,
    mode: 'fullTeam',
  },
  {
    id: 'before-2024',
    label: 'Before 2024',
    albumTitle: 'Executive Office Bearers Album',
    albumCode: 'Chairpersons, Vice Chairpersons & Secretariat · 2019–2024',
    items: formerObsBefore2024,
    mode: 'obs',
  },
];

function FormerTeam() {
  const [selectedBookId, setSelectedBookId] = useState(OB_BOOKS[0].id);
  const activeBook =
    OB_BOOKS.find((book) => book.id === selectedBookId) || OB_BOOKS[0];

  return (
    <main className="section page vintage-former-page">
      <SectionTitle>Former Faculty</SectionTitle>
      <VintageScrapbook
        albumTitle="Faculty Leadership Ledger"
        albumCode="HOD, President & Treasurer · 2016–2025"
        items={formerFaculty}
        mode="faculty"
      />

      <SectionTitle>Former Office Bearers</SectionTitle>
      <div
        className="ob-book-filter ob-book-filter-desktop"
        role="group"
        aria-label="Filter office bearers book by tenure"
      >
        {OB_BOOKS.map((book) => {
          const isActive = book.id === activeBook.id;
          return (
            <button
              key={book.id}
              type="button"
              aria-pressed={isActive}
              className={`ob-book-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => setSelectedBookId(book.id)}
            >
              {book.label}
            </button>
          );
        })}
      </div>

      <div
        className="ob-book-filter-mobile"
        role="group"
        aria-label="Select office bearers tenure book"
      >
        <VintageDropdownStepper
          label="Academic Year"
          options={OB_BOOKS.map((book) => ({
            value: book.id,
            label: book.label,
          }))}
          activeValue={activeBook.id}
          activeLabel={activeBook.label}
          onSelect={(val) => setSelectedBookId(val)}
          onPrev={() => {
            const idx = OB_BOOKS.findIndex((b) => b.id === activeBook.id);
            if (idx > 0) setSelectedBookId(OB_BOOKS[idx - 1].id);
          }}
          onNext={() => {
            const idx = OB_BOOKS.findIndex((b) => b.id === activeBook.id);
            if (idx < OB_BOOKS.length - 1) setSelectedBookId(OB_BOOKS[idx + 1].id);
          }}
          disablePrev={OB_BOOKS[0].id === activeBook.id}
          disableNext={OB_BOOKS[OB_BOOKS.length - 1].id === activeBook.id}
          prevAriaLabel="Newer office bearers book"
          nextAriaLabel="Older office bearers book"
          selectAriaLabel="Select office bearers academic year"
        />
      </div>

      <VintageScrapbook
        key={activeBook.id}
        albumTitle={activeBook.albumTitle}
        albumCode={activeBook.albumCode}
        items={activeBook.items}
        mode={activeBook.mode}
      />
    </main>
  );
}

export default FormerTeam;
