import React, { useEffect, useMemo, useRef, useState } from 'react';
import VintageDropdownStepper from './VintageDropdownStepper.jsx';
import './VintageScrapBook.css';

function parseTenureRange(yearStr = '') {
  const nums = (yearStr.match(/\d{2,4}/g) || []).map((raw) => {
    const n = parseInt(raw, 10);
    if (raw.length === 2) return n >= 80 ? 1900 + n : 2000 + n;
    return n;
  });
  if (nums.length >= 2) {
    const start = nums[0];
    let end = nums[1];
    if (end < start) {
      const century = Math.floor(start / 100) * 100;
      end = century + (end % 100);
      if (end < start) end += 100;
    }
    return { start, end };
  }
  if (nums.length === 1) return { start: nums[0], end: nums[0] };
  return { start: 0, end: 0 };
}

function buildFacultySpreads(facultyList) {
  const hods = facultyList.filter((p) =>
    /head of the department|\bhod\b/i.test(p.desg2 || '')
  );
  const nonHods = facultyList.filter(
    (p) => !/head of the department|\bhod\b/i.test(p.desg2 || '')
  );

  const groupsMap = new Map();
  nonHods.forEach((person) => {
    const key = (person.year || '').trim();
    if (!groupsMap.has(key)) groupsMap.set(key, []);
    groupsMap.get(key).push(person);
  });

  const spreads = [];
  groupsMap.forEach((members, yearLabel) => {
    const range = parseTenureRange(yearLabel);
    const matchingHod =
      hods.find((h) => {
        const hr = parseTenureRange(h.year);
        return hr.start <= range.start && hr.end >= range.end;
      }) || hods[0] || null;

    const president =
      members.find((m) => /president/i.test(m.desg2 || '')) || members[0] || null;
    const treasurer =
      members.find((m) => /treasurer/i.test(m.desg2 || '')) ||
      members.find((m) => m !== president) ||
      null;

    spreads.push({
      id: `faculty-${yearLabel}`,
      yearLabel: matchingHod
        ? `${yearLabel} · HOD (${matchingHod.year})`
        : yearLabel,
      pageSubtitle: 'Faculty Advisory & Leadership',
      leftItems: matchingHod ? [{ ...matchingHod, roleSlot: 'HOD' }] : [],
      rightItems: [
        ...(president ? [{ ...president, roleSlot: 'President' }] : []),
        ...(treasurer ? [{ ...treasurer, roleSlot: 'Treasurer' }] : []),
      ],
    });
  });

  return spreads;
}

function buildOBSpreads(obList) {
  const yearOrder = [];
  const byYear = new Map();

  obList.forEach((person) => {
    const yr = (person.year || '').trim();
    if (!byYear.has(yr)) {
      byYear.set(yr, []);
      yearOrder.push(yr);
    }
    byYear.get(yr).push(person);
  });

  return yearOrder.map((yr) => {
    const members = byYear.get(yr);
    const chairpersons = members.filter((m) =>
      /^chairperson/i.test((m.designation || '').trim())
    );
    const others = members.filter(
      (m) => !/^chairperson/i.test((m.designation || '').trim())
    );

    let leftItems = [];
    let rightItems = [];

    if (members.length === 5 && chairpersons.length === 2) {
      leftItems = chairpersons.slice(0, 2);
      rightItems = others.slice(0, 3);
    } else if (members.length === 4) {
      leftItems = members.slice(0, 2);
      rightItems = members.slice(2, 4);
    } else {
      const split = Math.ceil(members.length / 2);
      leftItems =
        chairpersons.length > 0 && chairpersons.length < members.length
          ? chairpersons
          : members.slice(0, split);
      rightItems =
        chairpersons.length > 0 && chairpersons.length < members.length
          ? others
          : members.slice(split);
    }

    return {
      id: `ob-${yr}`,
      yearLabel: yr,
      pageSubtitle: 'Executive Office Bearers',
      leftItems,
      rightItems,
    };
  });
}

function extractDomainName(designation = '') {
  return designation.replace(/^Secretary\s*-\s*/i, '').trim() || 'Team';
}

function buildFullTeamSpreads(obList) {
  const isExec = (m) =>
    /^(chairperson|vice chairperson|general secretary)$/i.test(
      (m.designation || '').trim()
    );

  const chairpersons = obList.filter((m) =>
    /^chairperson$/i.test((m.designation || '').trim())
  );
  const execOthers = obList.filter((m) =>
    /^(vice chairperson|general secretary)$/i.test((m.designation || '').trim())
  );

  const spreads = [];
  const tenureLabel = obList[0]?.year || 'Team';

  if (chairpersons.length > 0 || execOthers.length > 0) {
    spreads.push({
      id: `full-exec-${tenureLabel}`,
      yearLabel: tenureLabel,
      tabLabel: 'Executive',
      pageSubtitle: 'Executive Board',
      leftItems: chairpersons,
      rightItems: execOthers,
      leftFooter: 'Chairpersons',
      rightFooter: 'Vice Chairpersons & General Secretary',
    });
  }

  const domainOrder = [];
  const byDomain = new Map();

  obList
    .filter((m) => !isExec(m))
    .forEach((person) => {
      const domain = extractDomainName(person.designation);
      if (!byDomain.has(domain)) {
        byDomain.set(domain, []);
        domainOrder.push(domain);
      }
      byDomain.get(domain).push(person);
    });

  for (let i = 0; i < domainOrder.length; i += 2) {
    const leftDomain = domainOrder[i];
    const rightDomain = domainOrder[i + 1] || null;
    const leftItems = byDomain.get(leftDomain) || [];
    const rightItems = rightDomain ? byDomain.get(rightDomain) || [] : [];

    const shortLeft = leftDomain
      .replace('Quality Assurance and Control', 'QAC')
      .replace('Industrial Relations', 'IR')
      .replace('HR & Hospitality', 'HR')
      .replace('Marketing & Media', 'Media');
    const shortRight = rightDomain
      ? rightDomain
          .replace('Quality Assurance and Control', 'QAC')
          .replace('Industrial Relations', 'IR')
          .replace('HR & Hospitality', 'HR')
          .replace('Marketing & Media', 'Media')
      : null;

    spreads.push({
      id: `full-domain-${tenureLabel}-${i}`,
      yearLabel: tenureLabel,
      tabLabel: shortRight ? `${shortLeft} & ${shortRight}` : shortLeft,
      pageSubtitle: rightDomain ? `${leftDomain} · ${rightDomain}` : leftDomain,
      leftItems,
      rightItems,
      leftFooter: leftDomain,
      rightFooter: rightDomain || 'Office Bearers',
    });
  }

  return spreads;
}

function useIsMobileNotepad(breakpoint = 860) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= breakpoint : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpoint]);

  return isMobile;
}

function ScrapbookEntry({ person, isFaculty }) {
  const primaryRole = isFaculty ? person.desg2 : person.designation;
  const secondaryMeta = isFaculty ? person.desg1 : null;
  const link = person.linkedin || person.linkedIn;

  return (
    <article className="scrap-entry">
      <div className="scrap-photo-frame">
        <span className="tape tape-tl" aria-hidden="true" />
        <span className="tape tape-br" aria-hidden="true" />
        <img
          src={person.imgUrl}
          alt={person.name}
          className="scrap-photo"
          loading="lazy"
        />
      </div>

      <div className="scrap-details">
        {primaryRole && <span className="scrap-role-tag">{primaryRole}</span>}
        <h3 className="scrap-name">{person.name}</h3>
        {secondaryMeta && <p className="scrap-sub">{secondaryMeta}</p>}
        {isFaculty && person.year && (
          <p className="scrap-tenure">Tenure: {person.year}</p>
        )}
        {link && link !== 'https://cseaceg.org.in/formerteam.html' && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="scrap-link"
          >
            LinkedIn ↗
          </a>
        )}
      </div>
    </article>
  );
}

export default function VintageScrapbook({
  albumTitle,
  albumCode,
  items,
  mode = 'obs', // 'faculty' | 'obs'
  autoOpenDelayMs = 2500, // Stays still for ~2.5s before opening automatically
}) {
  const spreads = useMemo(() => {
    if (mode === 'faculty') return buildFacultySpreads(items);
    if (mode === 'fullTeam') return buildFullTeamSpreads(items);
    return buildOBSpreads(items);
  }, [items, mode]);

  const isMobile = useIsMobileNotepad(860);
  const isFaculty = mode === 'faculty';
  const isFullTeam = mode === 'fullTeam';

  const mobilePages = useMemo(() => {
    const pages = [];
    spreads.forEach((sp) => {
      const fallbackTab = sp.tabLabel || sp.yearLabel.split('·')[0].trim();

      if (isFaculty) {
        const combined = [...sp.leftItems, ...sp.rightItems];
        if (combined.length > 0) {
          pages.push({
            id: `${sp.id}-M`,
            tabLabel: fallbackTab,
            era: sp.yearLabel,
            footerLeft: 'Departmental Leadership',
            layoutClass: 'layout-faculty-mobile',
            items: combined,
          });
        }
        return;
      }

      const isExecSpread = isFullTeam && sp.id.startsWith('full-exec-');
      if (sp.leftItems.length > 0) {
        pages.push({
          id: `${sp.id}-L`,
          tabLabel: isExecSpread
            ? 'Executives'
            : isFullTeam && sp.leftFooter
            ? sp.leftFooter
            : fallbackTab,
          era: sp.yearLabel,
          footerLeft:
            sp.leftFooter || (isFaculty ? 'Departmental Leadership' : 'Chairpersons'),
          layoutClass: isFaculty
            ? 'layout-faculty-left'
            : `layout-ob-left-${sp.leftItems.length}`,
          items: sp.leftItems,
        });
      }
      if (sp.rightItems.length > 0) {
        pages.push({
          id: `${sp.id}-R`,
          tabLabel: isExecSpread
            ? 'Executives'
            : isFullTeam && sp.rightFooter
            ? sp.rightFooter
            : fallbackTab,
          era: sp.pageSubtitle,
          footerLeft:
            sp.rightFooter ||
            (isFaculty ? 'President & Treasurer' : 'Vice Chairpersons & Secretariat'),
          layoutClass: isFaculty
            ? 'layout-faculty-right'
            : `layout-ob-right-${sp.rightItems.length}`,
          items: sp.rightItems,
        });
      }
    });
    return pages;
  }, [spreads, isFaculty, isFullTeam]);

  const mobileFilterOptions = useMemo(() => {
    const seen = new Set();
    const opts = [];
    mobilePages.forEach((p, idx) => {
      if (!seen.has(p.tabLabel)) {
        seen.add(p.tabLabel);
        opts.push({ label: p.tabLabel, pageIdx: idx });
      }
    });
    return opts;
  }, [mobilePages]);

  const totalPages = isMobile ? mobilePages.length : spreads.length;
  const stageRef = useRef(null);

  const [hasReachedCover, setHasReachedCover] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState(null); // 'next' | 'prev' | null
  const [dragDelta, setDragDelta] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef({ x: 0, y: 0, active: false, lockedAxis: null });
  const flipTimeoutRef = useRef(null);
  const openTimerRef = useRef(null);

  // Detect scrolling into the closed book cover
  useEffect(() => {
    const node = stageRef.current;
    if (!node || hasReachedCover) return;

    if (typeof IntersectionObserver === 'undefined') {
      setHasReachedCover(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          setHasReachedCover(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.25,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasReachedCover]);

  // Keep cover still for ~2.5s after reaching it, then automatically open into two pages
  useEffect(() => {
    if (!hasReachedCover || isOpen) return;
    openTimerRef.current = window.setTimeout(() => {
      setIsOpen(true);
    }, autoOpenDelayMs);

    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, [hasReachedCover, isOpen, autoOpenDelayMs]);

  useEffect(() => {
    setPageIndex(0);
  }, [mode, totalPages]);

  useEffect(() => {
    return () => {
      if (flipTimeoutRef.current) window.clearTimeout(flipTimeoutRef.current);
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const navigateToIndex = (targetIdx) => {
    if (targetIdx < 0 || targetIdx >= totalPages) return;
    setHasReachedCover(true);

    if (!isOpen) {
      setPageIndex(targetIdx);
      setIsOpen(true);
      return;
    }

    if (targetIdx === pageIndex) return;

    const dir = targetIdx > pageIndex ? 'next' : 'prev';
    setFlipDirection(dir);
    if (flipTimeoutRef.current) window.clearTimeout(flipTimeoutRef.current);
    flipTimeoutRef.current = window.setTimeout(() => {
      setPageIndex(targetIdx);
      setFlipDirection(null);
    }, 340);
  };

  const triggerTurn = (dir) => {
    if (!isOpen) {
      setHasReachedCover(true);
      setIsOpen(true);
      return;
    }
    if (dir === 'next' && pageIndex < totalPages - 1) {
      navigateToIndex(pageIndex + 1);
    } else if (dir === 'prev' && pageIndex > 0) {
      navigateToIndex(pageIndex - 1);
    }
  };

  // Horizontal swipe/drag on both desktop book and mobile single-page horizontal book
  const handlePointerDown = (e) => {
    if (!isOpen) return;
    if (e.target.closest('button, a')) return;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      active: true,
      lockedAxis: null,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragStartRef.current.active) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    if (!dragStartRef.current.lockedAxis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      dragStartRef.current.lockedAxis =
        Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (dragStartRef.current.lockedAxis === 'x') {
      if (isMobile && e.cancelable) e.preventDefault();
      setDragDelta(Math.max(-140, Math.min(140, dx)));
    }
  };

  const finishPointerDrag = () => {
    if (!dragStartRef.current.active) return;
    const finalDelta = dragDelta;
    dragStartRef.current = { x: 0, y: 0, active: false, lockedAxis: null };
    setIsDragging(false);
    setDragDelta(0);

    if (finalDelta < -50) {
      triggerTurn('next');
    } else if (finalDelta > 50) {
      triggerTurn('prev');
    }
  };

  const safeIndex = Math.min(pageIndex, Math.max(0, totalPages - 1));
  const currentSpread = spreads[Math.min(safeIndex, Math.max(0, spreads.length - 1))] || spreads[0];
  const currentMobilePage = mobilePages[safeIndex] || mobilePages[0];
  const activeMobileFilterIdx =
    mobileFilterOptions.find((o) => o.label === currentMobilePage?.tabLabel)?.pageIdx ?? 0;

  const interactiveTransform = isDragging
    ? `perspective(1500px) rotateY(${(dragDelta * 0.07).toFixed(2)}deg) translateX(${(
        dragDelta * 0.14
      ).toFixed(1)}px)`
    : undefined;

  return (
    <section className="scrapbook-shell" aria-label={albumTitle}>
      {/* Top Year / Domain Filter Strip & Navigation */}
      {isMobile ? (
        <div
          className="scrapbook-mobile-filter"
          role="group"
          aria-label={mode === 'fullTeam' ? 'Filter by domain' : 'Filter by tenure year'}
        >
          <VintageDropdownStepper
            label={mode === 'fullTeam' ? 'Domain' : 'Tenure Year'}
            options={mobileFilterOptions.map((opt) => ({
              value: opt.pageIdx,
              label: opt.label,
            }))}
            activeValue={activeMobileFilterIdx}
            activeLabel={currentMobilePage?.tabLabel || ''}
            onSelect={(val) => navigateToIndex(Number(val))}
            onPrev={() => navigateToIndex(safeIndex - 1)}
            onNext={() => navigateToIndex(safeIndex + 1)}
            disablePrev={safeIndex <= 0}
            disableNext={safeIndex >= totalPages - 1}
            prevAriaLabel="Previous page"
            nextAriaLabel="Next page"
            selectAriaLabel={mode === 'fullTeam' ? 'Select domain' : 'Select tenure year'}
          />
        </div>
      ) : (
        <div className="scrapbook-toolbar">
          <button
            type="button"
            className="scrap-nav-btn"
            onClick={() => triggerTurn('prev')}
            disabled={!isOpen || pageIndex === 0}
            aria-label="Previous tenure page"
          >
            ← Prev
          </button>

          <div className="scrap-year-tabs" role="tablist" aria-label="Filter by tenure year">
            {spreads.map((sp, idx) => (
              <button
                key={sp.id}
                type="button"
                role="tab"
                aria-selected={idx === pageIndex}
                className={`scrap-year-pill ${idx === pageIndex ? 'is-active' : ''}`}
                onClick={() => navigateToIndex(idx)}
              >
                {sp.tabLabel || sp.yearLabel.split('·')[0].trim()}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="scrap-nav-btn"
            onClick={() => triggerTurn('next')}
            disabled={!isOpen || pageIndex >= spreads.length - 1}
            aria-label="Next tenure page"
          >
            Next →
          </button>
        </div>
      )}

      {/* Centered Single-Page Closed Cover -> Open Book */}
      <div
        ref={stageRef}
        className={`book-stage ${isMobile ? 'is-horizontal-mobile' : 'is-book-desktop'} ${
          isOpen ? 'is-open' : 'is-closed'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        onPointerLeave={() => {
          if (dragStartRef.current.active) finishPointerDrag();
        }}
      >
        {/* Book Spread (Desktop: 2 pages, Mobile: 1 horizontal page) */}
        <div
          className={`book-spread ${
            flipDirection === 'next'
              ? 'turning-next'
              : flipDirection === 'prev'
              ? 'turning-prev'
              : ''
          }`}
          style={{ transform: interactiveTransform }}
        >
          {/* Paper Curl Overlay During Turn */}
          <div className="page-curl-sheet" aria-hidden="true" />

          {isMobile && currentMobilePage ? (
            <>
              <div className="book-spine book-spine--mobile-left" aria-hidden="true" />
              <div className={`book-page book-page-single ${currentMobilePage.layoutClass}`}>
                <header className="page-header">
                  <span className="page-folio">Folio {safeIndex + 1}</span>
                </header>

                <div className="page-entries">
                  {currentMobilePage.items.map((person, idx) => (
                    <ScrapbookEntry
                      key={`${currentMobilePage.id}-${person.id || person.name}-${idx}`}
                      person={person}
                      isFaculty={isFaculty}
                    />
                  ))}
                </div>

                <footer className="page-footer">
                  <span>CSEA</span>
                  <span>
                    {safeIndex + 1} / {totalPages} · Swipe ◄ ►
                  </span>
                </footer>
              </div>
            </>
          ) : (
            <>
              {/* Left Page */}
              <div
                className={`book-page book-page-left ${
                  isFaculty
                    ? 'layout-faculty-left'
                    : `layout-ob-left-${currentSpread.leftItems.length}`
                }`}
              >
                <header className="page-header">
                  <span className="page-folio">Folio {pageIndex * 2 + 1}</span>
                </header>

                <div className="page-entries">
                  {currentSpread.leftItems.map((person, idx) => (
                    <ScrapbookEntry
                      key={`${currentSpread.id}-L-${person.id || person.name}-${idx}`}
                      person={person}
                      isFaculty={isFaculty}
                    />
                  ))}
                </div>

                <footer className="page-footer">
                  <span>CSEA</span>
                </footer>
              </div>

              {/* Center Spine Crease */}
              <div className="book-spine" aria-hidden="true" />

              {/* Right Page */}
              <div
                className={`book-page book-page-right ${
                  isFaculty
                    ? 'layout-faculty-right'
                    : `layout-ob-right-${currentSpread.rightItems.length}`
                }`}
              >
                <div className="page-entries">
                  {currentSpread.rightItems.map((person, idx) => (
                    <ScrapbookEntry
                      key={`${currentSpread.id}-R-${person.id || person.name}-${idx}`}
                      person={person}
                      isFaculty={isFaculty}
                    />
                  ))}
                </div>

                <footer className="page-footer">
                  <span />
                  <span>
                    {pageIndex + 1} / {spreads.length}
                  </span>
                </footer>
              </div>
            </>
          )}
        </div>

        {/* Single-Page Centered Closed Cover */}
        <div
          className="book-cover"
          onClick={() => {
            setHasReachedCover(true);
            setIsOpen(true);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setHasReachedCover(true);
              setIsOpen(true);
            }
          }}
        >
          <div className="book-cover-inner">
            <span className="cover-seal">CSEA · CEG</span>
            <h2 className="cover-title">{albumTitle}</h2>
            <p className="cover-code">{albumCode}</p>
            <span className="cover-hint">
              {hasReachedCover ? 'Opening Ledger…' : 'Scroll to View Album'}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar (Desktop only) */}
      {!isMobile && (
        <div className="scrapbook-bottom-bar">
          <button
            type="button"
            className="scrap-nav-btn"
            onClick={() => triggerTurn('prev')}
            disabled={!isOpen || pageIndex === 0}
          >
            ← Previous Page
          </button>
          <button
            type="button"
            className="scrap-nav-btn"
            onClick={() => triggerTurn('next')}
            disabled={!isOpen || pageIndex >= spreads.length - 1}
          >
            Next Page →
          </button>
        </div>
      )}
    </section>
  );
}