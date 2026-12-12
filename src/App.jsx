import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  Anchor,
  Users,
  Calendar,
  Plus,
  Trash2,
  Download,
  Upload,
  Eye,
  Edit3,
  RefreshCw,
  Award,
  CheckCircle2,
  Ship,
  Share2,
  FileSpreadsheet,
  CloudUpload,
  Settings,
  AlertCircle,
} from 'lucide-react';

const RRS_CODES = ['FIN', 'OCS', 'DSQ', 'DNF', 'DNS', 'RET', 'DNC', 'ZFP', 'RDG'];

const STORAGE_KEYS = {
  GH_CONFIG: 'lsc_github_sync_config_v1',
  DRAFT_DATA: 'lsc_race_draft_backup_v1',
};

const DEFAULT_GH_CONFIG = {
  owner: 'landingssailing-maker',
  repo: 'landings-sailing-scores',
  branch: 'main',
  path: 'public/data/race-data.json',
  token: '',
};

const INITIAL_BOATS = [
  { id: 'b-101', sailNumber: '1988', name: 'Scholar', boatClass: 'Rhodes 19', active: true },
  { id: 'b-102', sailNumber: '1043', name: 'Susan B', boatClass: 'Rhodes 19', active: true },
  { id: 'b-103', sailNumber: '5984', name: 'Sinbad', boatClass: 'Rhodes 19', active: true },
  { id: 'b-104', sailNumber: '5981', name: 'Yankee', boatClass: 'Rhodes 19', active: true },
  { id: 'b-105', sailNumber: '5980', name: 'Harvest Moon', boatClass: 'Rhodes 19', active: true },
  { id: 'b-106', sailNumber: '3128', name: 'Tinker Bell', boatClass: 'Rhodes 19', active: true },
  { id: 'b-107', sailNumber: '1173', name: 'Uno Mas', boatClass: 'Rhodes 19', active: true },
  { id: 'b-108', sailNumber: '5982', name: 'Randy', boatClass: 'Rhodes 19', active: true },
  { id: 'b-201', sailNumber: '2736', name: 'Gone With The Wind', boatClass: 'J/24', active: true },
  { id: 'b-202', sailNumber: '5443', name: 'Bonnie Blue', boatClass: 'J/24', active: true },
];

const INITIAL_MEMBERS = [
  { id: 'm-1', name: 'David Bacon', preferredClass: 'Both', active: true },
  { id: 'm-2', name: 'David Bailey', preferredClass: 'Both', active: true },
  { id: 'm-3', name: 'Brian Burtnik', preferredClass: 'Both', active: true },
  { id: 'm-4', name: 'Hannah Burtnik', preferredClass: 'Both', active: true },
  { id: 'm-5', name: 'Jessica Carter', preferredClass: 'Both', active: true },
  { id: 'm-6', name: 'Jeff Chandor', preferredClass: 'Both', active: true },
  { id: 'm-7', name: 'Bruce Chong', preferredClass: 'Both', active: true },
  { id: 'm-8', name: 'Chris Cleary', preferredClass: 'Both', active: true },
  { id: 'm-9', name: 'Daintry Cleary', preferredClass: 'Both', active: true },
  { id: 'm-10', name: 'Bill Doggett', preferredClass: 'Both', active: true },
  { id: 'm-11', name: 'Jim Dwyer', preferredClass: 'Both', active: true },
  { id: 'm-12', name: 'Jennifer Dwyer', preferredClass: 'Both', active: true },
  { id: 'm-13', name: 'Paul Evans', preferredClass: 'Both', active: true },
  { id: 'm-14', name: 'Pat Howard', preferredClass: 'Both', active: true },
  { id: 'm-15', name: 'Kathi Huddleston', preferredClass: 'Both', active: true },
  { id: 'm-16', name: 'David Jefferiss', preferredClass: 'Both', active: true },
  { id: 'm-17', name: 'Dick Kowal', preferredClass: 'Both', active: true },
  { id: 'm-18', name: 'John Leamon', preferredClass: 'Both', active: true },
  { id: 'm-19', name: 'Scott Loehr', preferredClass: 'Both', active: true },
  { id: 'm-20', name: 'Cindy Loughran', preferredClass: 'Both', active: true },
  { id: 'm-21', name: 'Angela Margolit', preferredClass: 'Both', active: true },
  { id: 'm-22', name: 'James Nicol', preferredClass: 'Both', active: true },
  { id: 'm-23', name: 'George Orient', preferredClass: 'Both', active: true },
  { id: 'm-24', name: 'Rose Oughtred', preferredClass: 'Both', active: true },
  { id: 'm-25', name: 'Sandi Parshall', preferredClass: 'Both', active: true },
  { id: 'm-26', name: 'Stephanie Pendleton', preferredClass: 'Both', active: true },
  { id: 'm-27', name: 'Alan Perper', preferredClass: 'Both', active: true },
  { id: 'm-28', name: 'Mike Rouzee', preferredClass: 'Both', active: true },
  { id: 'm-29', name: 'Sophus Schanche', preferredClass: 'Both', active: true },
  { id: 'm-30', name: 'Janet Stout', preferredClass: 'Both', active: true },
  { id: 'm-31', name: 'Steve Terrio', preferredClass: 'Both', active: true },
];

const INITIAL_RACE_DAYS = [];

function encodeUtf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function computeEntryPoints(entry, totalStarredInRace) {
  const effectiveFleet =
    entry.fleetSizeOverride && Number(entry.fleetSizeOverride) > 0
      ? Number(entry.fleetSizeOverride)
      : Math.max(totalStarredInRace, 1);

  if (!entry.rrsCode || entry.rrsCode === 'FIN') {
    const pos = Number(entry.finishPos);
    return Number.isFinite(pos) && pos > 0 ? pos : effectiveFleet + 1;
  }
  if (entry.rrsCode === 'ZFP') {
    const pos = Number(entry.finishPos) || 1;
    return Math.min(effectiveFleet + 1, pos + Math.ceil(effectiveFleet * 0.2));
  }
  if (entry.rrsCode === 'RDG') {
    const pos = Number(entry.finishPos);
    return Number.isFinite(pos) && pos > 0 ? pos : (effectiveFleet + 1) / 2;
  }
  return effectiveFleet + 1;
}

function normalizePreferredClass(raw) {
  const val = String(raw || '').trim().toLowerCase();
  if (val.includes('j/24') || val.includes('j24')) return 'J/24';
  if (val.includes('rhodes') || val.includes('r19')) return 'Rhodes 19';
  return 'Both';
}

export default function App() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialReadOnly = urlParams.get('mode') === 'view';

  const [isReadOnly, setIsReadOnly] = useState(initialReadOnly);
  const [activeTab, setActiveTab] = useState('scoring');
  const [dataSourceLabel, setDataSourceLabel] = useState('Club Roster (31 Members / 10 Boats)');
  const [statusBanner, setStatusBanner] = useState({ text: '', type: 'info' });
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [ghConfig, setGhConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GH_CONFIG);
      return saved ? { ...DEFAULT_GH_CONFIG, ...JSON.parse(saved) } : DEFAULT_GH_CONFIG;
    } catch {
      return DEFAULT_GH_CONFIG;
    }
  });
  const [showGhModal, setShowGhModal] = useState(false);
  const [isSavingToGitHub, setIsSavingToGitHub] = useState(false);

  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [boats, setBoats] = useState(INITIAL_BOATS);
  const [raceDays, setRaceDays] = useState(INITIAL_RACE_DAYS);
  const [isInitialLoaded, setIsInitialLoaded] = useState(false);

  const [selectedDayId, setSelectedDayId] = useState('');
  const [selectedRaceId, setSelectedRaceId] = useState('');
  const [boatToAdd, setBoatToAdd] = useState('');

  const [newDayTitle, setNewDayTitle] = useState('');
  const [newDayDate, setNewDayDate] = useState(new Date().toISOString().slice(0, 10));
  const [newDayVenue, setNewDayVenue] = useState('Landings Harbor');
  const [newDayRegatta, setNewDayRegatta] = useState(false);

  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberClass, setNewMemberClass] = useState('Both');
  const [bulkMembersText, setBulkMembersText] = useState('');
  const [bulkDefaultClass, setBulkDefaultClass] = useState('Both');

  const [newSailNum, setNewSailNum] = useState('');
  const [newBoatName, setNewBoatName] = useState('');
  const [newBoatClass, setNewBoatClass] = useState('Rhodes 19');

  const notify = (text, type = 'info') => {
    setStatusBanner({ text, type });
    setTimeout(() => setStatusBanner({ text: '', type: 'info' }), 5500);
  };

  useEffect(() => {
    let active = true;
    const baseUrl = import.meta.env.BASE_URL || './';
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const jsonUrl = `${normalizedBase}data/race-data.json?t=${Date.now()}`;

    fetch(jsonUrl, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('No static JSON file');
        return res.json();
      })
      .then((json) => {
        if (!active || !json) return;
        if (Array.isArray(json.members)) setMembers(json.members);
        if (Array.isArray(json.boats)) setBoats(json.boats);
        if (Array.isArray(json.raceDays)) {
          setRaceDays(json.raceDays);
          setSelectedDayId(json.raceDays[0]?.id || '');
          setSelectedRaceId(json.raceDays[0]?.races?.[0]?.id || '');
        }
        setDataSourceLabel('public/data/race-data.json');
      })
      .catch(() => {
        setDataSourceLabel('Built-in Club Roster (31 Members / 10 Boats)');
      })
      .finally(() => {
        if (active) setIsInitialLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  // Keep a local browser draft backup whenever edits occur in Admin Edit Mode
  useEffect(() => {
    if (!isInitialLoaded || isReadOnly) return;
    try {
      localStorage.setItem(
        STORAGE_KEYS.DRAFT_DATA,
        JSON.stringify({
          savedAt: new Date().toISOString(),
          members,
          boats,
          raceDays,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [members, boats, raceDays, isInitialLoaded, isReadOnly]);

  const markDirty = () => {
    if (!isReadOnly) setHasUnsavedChanges(true);
  };

  const handleSaveGhConfig = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEYS.GH_CONFIG, JSON.stringify(ghConfig));
      setShowGhModal(false);
      notify('GitHub sync settings saved to this browser.');
    } catch {
      notify('Could not save settings to browser storage.', 'error');
    }
  };

  const handleCommitToGitHub = async () => {
    if (isReadOnly) return;
    if (!ghConfig.token?.trim()) {
      setShowGhModal(true);
      notify('Enter your GitHub Personal Access Token first to enable 1-click commits.', 'error');
      return;
    }

    setIsSavingToGitHub(true);
    try {
      const owner = ghConfig.owner.trim();
      const repo = ghConfig.repo.trim();
      const branch = ghConfig.branch.trim() || 'main';
      const cleanPath = ghConfig.path.trim().replace(/^\/+/, '');
      const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${cleanPath}`;

      const headers = {
        Authorization: `Bearer ${ghConfig.token.trim()}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      };

      // 1. Fetch existing file SHA if the file already exists in the repo
      let existingSha = undefined;
      const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
        method: 'GET',
        headers,
      });

      if (getRes.ok) {
        const fileMeta = await getRes.json();
        existingSha = fileMeta.sha;
      } else if (getRes.status !== 404) {
        const errData = await getRes.json().catch(() => ({}));
        throw new Error(errData.message || `GitHub lookup failed (${getRes.status})`);
      }

      // 2. Build JSON payload and commit directly via GitHub Contents API
      const payload = {
        club: 'Landings Sailing Club',
        updatedAt: new Date().toISOString(),
        members,
        boats,
        raceDays,
      };
      const jsonString = JSON.stringify(payload, null, 2);
      const encodedContent = encodeUtf8ToBase64(jsonString);

      const putBody = {
        message: `Update race results (${new Date().toLocaleDateString('en-US')})`,
        content: encodedContent,
        branch,
      };
      if (existingSha) putBody.sha = existingSha;

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify(putBody),
      });

      if (!putRes.ok) {
        const errData = await putRes.json().catch(() => ({}));
        throw new Error(errData.message || `GitHub commit failed (${putRes.status})`);
      }

      setHasUnsavedChanges(false);
      setDataSourceLabel('public/data/race-data.json (Synced)');
      notify(
        'Committed directly to GitHub! Live View-Only standings will update in ~1 minute after GitHub Actions finishes.'
      );
    } catch (err) {
      notify(`GitHub Save Error: ${err.message}`, 'error');
    } finally {
      setIsSavingToGitHub(false);
    }
  };

  const selectedDay = useMemo(
    () => raceDays.find((d) => d.id === selectedDayId) || raceDays[0] || null,
    [raceDays, selectedDayId]
  );

  useEffect(() => {
    if (selectedDay && selectedDay.races?.length > 0) {
      const exists = selectedDay.races.some((r) => r.id === selectedRaceId);
      if (!exists) setSelectedRaceId(selectedDay.races[0].id);
    } else {
      setSelectedRaceId('');
    }
  }, [selectedDay, selectedRaceId]);

  const selectedRace = useMemo(
    () => selectedDay?.races?.find((r) => r.id === selectedRaceId) || selectedDay?.races?.[0] || null,
    [selectedDay, selectedRaceId]
  );

  const boatMap = useMemo(() => {
    const map = {};
    boats.forEach((b) => {
      map[b.id] = b;
    });
    return map;
  }, [boats]);

  const analytics = useMemo(() => {
    const boatStats = {};
    boats.forEach((b) => {
      boatStats[b.id] = {
        boat: b,
        starts: 0,
        totalPoints: 0,
        avgPoints: null,
      };
    });

    const memberStats = {};
    members.forEach((m) => {
      memberStats[m.id] = {
        member: m,
        racesSailed: 0,
        skipperRaces: 0,
        crewRaces: 0,
        rcDays: 0,
        totalPoints: 0,
        rhodesPoints: 0,
        rhodesStarts: 0,
        j24Points: 0,
        j24Starts: 0,
        avgPoints: null,
        rhodesAvg: null,
        j24Avg: null,
      };
    });

    raceDays.forEach((day) => {
      const dayRaceAverages = [];

      (day.races || []).forEach((race) => {
        const entries = race.entries || [];
        const starterCount = entries.length;
        const racePointsList = [];

        entries.forEach((entry) => {
          const pts = computeEntryPoints(entry, starterCount);
          racePointsList.push(pts);

          if (boatStats[entry.boatId]) {
            boatStats[entry.boatId].starts += 1;
            boatStats[entry.boatId].totalPoints += pts;
          }

          const allSailors = [
            { id: entry.skipperId, role: 'skipper' },
            ...(entry.crewIds || []).filter(Boolean).map((id) => ({ id, role: 'crew' })),
          ];

          allSailors.forEach(({ id, role }) => {
            if (!id || !memberStats[id]) return;
            memberStats[id].racesSailed += 1;
            if (role === 'skipper') memberStats[id].skipperRaces += 1;
            if (role === 'crew') memberStats[id].crewRaces += 1;
            memberStats[id].totalPoints += pts;

            if (race.raceClass === 'Rhodes 19') {
              memberStats[id].rhodesPoints += pts;
              memberStats[id].rhodesStarts += 1;
            } else if (race.raceClass === 'J/24') {
              memberStats[id].j24Points += pts;
              memberStats[id].j24Starts += 1;
            }
          });
        });

        if (racePointsList.length > 0) {
          const avg = racePointsList.reduce((a, b) => a + b, 0) / racePointsList.length;
          dayRaceAverages.push(avg);
        }
      });

      if (Array.isArray(day.rcMemberIds) && day.rcMemberIds.length > 0 && dayRaceAverages.length > 0) {
        day.rcMemberIds.forEach((mId) => {
          if (!memberStats[mId]) return;
          memberStats[mId].rcDays += 1;
          dayRaceAverages.forEach((raceAvg) => {
            memberStats[mId].racesSailed += 1;
            memberStats[mId].totalPoints += raceAvg;
          });
        });
      }
    });

    Object.values(boatStats).forEach((bs) => {
      bs.avgPoints = bs.starts > 0 ? bs.totalPoints / bs.starts : null;
    });

    Object.values(memberStats).forEach((ms) => {
      ms.avgPoints = ms.racesSailed > 0 ? ms.totalPoints / ms.racesSailed : null;
      ms.rhodesAvg = ms.rhodesStarts > 0 ? ms.rhodesPoints / ms.rhodesStarts : null;
      ms.j24Avg = ms.j24Starts > 0 ? ms.j24Points / ms.j24Starts : null;
    });

    return {
      boatList: Object.values(boatStats).sort((a, b) => {
        if (a.avgPoints === null && b.avgPoints === null) return a.boat.sailNumber.localeCompare(b.boat.sailNumber);
        if (a.avgPoints === null) return 1;
        if (b.avgPoints === null) return -1;
        return a.avgPoints - b.avgPoints;
      }),
      memberList: Object.values(memberStats).sort((a, b) => {
        if (a.avgPoints === null && b.avgPoints === null) return a.member.name.localeCompare(b.member.name);
        if (a.avgPoints === null) return 1;
        if (b.avgPoints === null) return -1;
        return a.avgPoints - b.avgPoints;
      }),
    };
  }, [boats, members, raceDays]);

  const handleCreateRaceDay = (e) => {
    e.preventDefault();
    if (isReadOnly || !newDayTitle.trim()) return;
    const dayId = `rd-${Date.now()}`;
    const race1Id = `r-${Date.now()}-1`;
    const newDay = {
      id: dayId,
      date: newDayDate,
      title: newDayTitle.trim(),
      venue: newDayVenue.trim() || 'Landings Harbor',
      isRegatta: newDayRegatta,
      rcMemberIds: [],
      races: [
        {
          id: race1Id,
          name: 'R1',
          raceClass: 'Rhodes 19',
          entries: [],
        },
      ],
    };
    setRaceDays((prev) => [newDay, ...prev]);
    setSelectedDayId(dayId);
    setSelectedRaceId(race1Id);
    setNewDayTitle('');
    markDirty();
    notify('Created new race day. Add boats and assign skippers/crew below.');
  };

  const handleDeleteRaceDay = (dayId) => {
    if (isReadOnly) return;
    setRaceDays((prev) => {
      const remaining = prev.filter((d) => d.id !== dayId);
      if (selectedDayId === dayId) {
        const nextDay = remaining[0] || null;
        setSelectedDayId(nextDay?.id || '');
        setSelectedRaceId(nextDay?.races?.[0]?.id || '');
      }
      return remaining;
    });
    markDirty();
    notify('Removed race day. Click "Save to GitHub" to publish.');
  };

  const handleAddRaceToDay = (raceClass = 'Rhodes 19') => {
    if (isReadOnly || !selectedDay) return;
    const existingRaces = selectedDay.races || [];
    const nextNum = existingRaces.length + 1;

    const templateRace =
      [...existingRaces].reverse().find((r) => r.raceClass === raceClass && r.entries?.length > 0) ||
      [...existingRaces].reverse().find((r) => r.entries?.length > 0);

    const carriedEntries = templateRace
      ? templateRace.entries.map((en) => ({
          boatId: en.boatId,
          skipperId: en.skipperId || '',
          crewIds: [...(en.crewIds || ['', '', ''])],
          finishPos: en.finishPos ?? '',
          rrsCode: 'FIN',
          fleetSizeOverride: raceClass === 'J/24' ? (en.fleetSizeOverride ?? 7) : null,
        }))
      : [];

    const newRace = {
      id: `r-${Date.now()}`,
      name: `R${nextNum}${raceClass === 'J/24' ? ' - J/24' : ''}`,
      raceClass,
      entries: carriedEntries,
    };

    setRaceDays((prev) =>
      prev.map((d) => (d.id === selectedDay.id ? { ...d, races: [...d.races, newRace] } : d))
    );
    setSelectedRaceId(newRace.id);
    markDirty();
    notify(
      carriedEntries.length > 0
        ? `Added ${newRace.name} with ${carriedEntries.length} boat${carriedEntries.length === 1 ? '' : 's'} & crew copied from ${templateRace.name}.`
        : `Added ${newRace.name}`
    );
  };

  const handleAddBoatToRace = () => {
    if (isReadOnly || !selectedDay || !selectedRace || !boatToAdd) return;
    const boat = boatMap[boatToAdd];
    if (!boat) return;
    const alreadyInRace = selectedRace.entries.some((en) => en.boatId === boat.id);
    if (alreadyInRace) {
      notify(`${boat.sailNumber} is already in ${selectedRace.name}.`);
      return;
    }

    const newEntry = {
      boatId: boat.id,
      skipperId: '',
      crewIds: ['', '', ''],
      finishPos: selectedRace.entries.length + 1,
      rrsCode: 'FIN',
      fleetSizeOverride: boat.boatClass === 'J/24' ? 7 : null,
    };

    setRaceDays((prev) =>
      prev.map((d) => {
        if (d.id !== selectedDay.id) return d;
        return {
          ...d,
          races: d.races.map((r) =>
            r.id === selectedRace.id ? { ...r, entries: [newEntry, ...r.entries] } : r
          ),
        };
      })
    );
    setBoatToAdd('');
    markDirty();
  };

  const updateEntryField = (boatId, updater) => {
    if (isReadOnly || !selectedDay || !selectedRace) return;
    setRaceDays((prev) =>
      prev.map((d) => {
        if (d.id !== selectedDay.id) return d;
        return {
          ...d,
          races: d.races.map((r) => {
            if (r.id !== selectedRace.id) return r;
            return {
              ...r,
              entries: r.entries.map((en) => (en.boatId === boatId ? updater(en) : en)),
            };
          }),
        };
      })
    );
    markDirty();
  };

  const handleSwapHelmWithFirstCrew = (entry) => {
    const firstCrewId = (entry.crewIds || []).find(Boolean);
    if (!firstCrewId) {
      notify('Select Crew 1 first to swap skipper and crew.');
      return;
    }
    updateEntryField(entry.boatId, (en) => {
      const updatedCrew = [...(en.crewIds || ['', '', ''])];
      const idx = updatedCrew.indexOf(firstCrewId);
      if (idx !== -1) {
        updatedCrew[idx] = en.skipperId || '';
      }
      return {
        ...en,
        skipperId: firstCrewId,
        crewIds: updatedCrew,
      };
    });
  };

  const handleRemoveBoatFromRace = (boatId) => {
    if (isReadOnly || !selectedDay || !selectedRace) return;
    setRaceDays((prev) =>
      prev.map((d) => {
        if (d.id !== selectedDay.id) return d;
        return {
          ...d,
          races: d.races.map((r) =>
            r.id === selectedRace.id
              ? { ...r, entries: r.entries.filter((en) => en.boatId !== boatId) }
              : r
          ),
        };
      })
    );
    markDirty();
  };

  const toggleRcVolunteer = (memberId) => {
    if (isReadOnly || !selectedDay) return;
    setRaceDays((prev) =>
      prev.map((d) => {
        if (d.id !== selectedDay.id) return d;
        const current = d.rcMemberIds || [];
        const next = current.includes(memberId)
          ? current.filter((id) => id !== memberId)
          : [...current, memberId];
        return { ...d, rcMemberIds: next };
      })
    );
    markDirty();
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (isReadOnly || !newMemberName.trim()) return;
    setMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        name: newMemberName.trim(),
        preferredClass: newMemberClass,
        active: true,
      },
    ]);
    setNewMemberName('');
    markDirty();
    notify('Added club member.');
  };

  const handleBulkImportMembers = (e) => {
    e.preventDefault();
    if (isReadOnly || !bulkMembersText.trim()) return;

    const existingNames = new Set(members.map((m) => m.name.trim().toLowerCase()));
    const lines = bulkMembersText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const added = [];
    let skipped = 0;

    lines.forEach((line, index) => {
      const parts = line.includes('\t') ? line.split('\t') : line.split(',');
      const rawName = (parts[0] || '').replace(/^["']|["']$/g, '').trim();
      if (!rawName || rawName.toLowerCase() === 'name' || rawName.toLowerCase() === 'member name') {
        return;
      }
      if (existingNames.has(rawName.toLowerCase())) {
        skipped += 1;
        return;
      }
      existingNames.add(rawName.toLowerCase());
      const preferredClass = parts[1] ? normalizePreferredClass(parts[1]) : bulkDefaultClass;
      added.push({
        id: `m-${Date.now()}-${index}`,
        name: rawName,
        preferredClass,
        active: true,
      });
    });

    if (added.length > 0) {
      setMembers((prev) => [...prev, ...added]);
      markDirty();
    }
    setBulkMembersText('');
    notify(
      `Imported ${added.length} member${added.length === 1 ? '' : 's'}${
        skipped > 0 ? ` (${skipped} duplicate${skipped === 1 ? '' : 's'} skipped)` : ''
      }. Click "Save to GitHub" to publish.`
    );
  };

  const handleCsvFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setBulkMembersText(String(ev.target?.result || ''));
      notify(`Loaded ${file.name} into the import box—review and click Import Members.`);
    };
    reader.readAsText(file);
  };

  const handleDeleteMember = (memberId) => {
    if (isReadOnly) return;
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    markDirty();
  };

  const handleAddBoat = (e) => {
    e.preventDefault();
    if (isReadOnly || !newSailNum.trim()) return;
    setBoats((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        sailNumber: newSailNum.trim(),
        name: newBoatName.trim() || newSailNum.trim(),
        boatClass: newBoatClass,
        active: true,
      },
    ]);
    setNewSailNum('');
    setNewBoatName('');
    markDirty();
    notify('Added boat to fleet.');
  };

  const handleDeleteBoat = (boatId) => {
    if (isReadOnly) return;
    setBoats((prev) => prev.filter((b) => b.id !== boatId));
    markDirty();
  };

  const handleDownloadJson = () => {
    const payload = {
      club: 'Landings Sailing Club',
      updatedAt: new Date().toISOString(),
      members,
      boats,
      raceDays,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'race-data.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded backup race-data.json.');
  };

  const handleUploadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (Array.isArray(parsed.members)) setMembers(parsed.members);
        if (Array.isArray(parsed.boats)) setBoats(parsed.boats);
        if (Array.isArray(parsed.raceDays)) setRaceDays(parsed.raceDays);
        setDataSourceLabel(file.name);
        markDirty();
        notify(`Loaded ${file.name}`);
      } catch {
        notify('Invalid JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const copyViewOnlyLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'view');
    navigator.clipboard?.writeText(url.toString());
    notify('Copied read-only link (?mode=view) to clipboard.');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-600 rounded-lg">
              <Anchor className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Landings Sailing Club — Race Scoring
              </h1>
              <p className="text-xs text-slate-300">
                Rhodes 19 One Design &amp; J/24 Spinnaker • Source: {dataSourceLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={copyViewOnlyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
            >
              <Share2 className="w-3.5 h-3.5" />
              Copy View-Only URL
            </button>

            {!isReadOnly && (
              <>
                <button
                  onClick={handleCommitToGitHub}
                  disabled={isSavingToGitHub}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white transition ${
                    hasUnsavedChanges
                      ? 'bg-emerald-500 hover:bg-emerald-400 ring-2 ring-emerald-300/60'
                      : 'bg-emerald-600 hover:bg-emerald-500'
                  } disabled:opacity-60`}
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  {isSavingToGitHub
                    ? 'Committing...'
                    : hasUnsavedChanges
                    ? 'Save to GitHub *'
                    : 'Save to GitHub'}
                </button>

                <button
                  onClick={() => setShowGhModal(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  title="Configure GitHub Token"
                >
                  <Settings className="w-3.5 h-3.5" />
                  GitHub Setup
                </button>

                <button
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  title="Download local backup JSON"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON
                </button>

                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Load JSON
                  <input type="file" accept="application/json" onChange={handleUploadJson} className="hidden" />
                </label>
              </>
            )}

            <button
              onClick={() => setIsReadOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                isReadOnly
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-sky-600 text-white hover:bg-sky-500'
              }`}
            >
              {isReadOnly ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
              {isReadOnly ? 'View-Only (Switch to Edit)' : 'Admin Edit Mode'}
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 flex gap-2 border-t border-slate-800">
          {[
            { id: 'scoring', label: 'Race Days & Scoring', icon: Calendar },
            { id: 'standings', label: 'Member & Boat Standings', icon: Trophy },
            { id: 'roster', label: 'Members & Fleet (50 / 10)', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
                  active
                    ? 'border-sky-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* GitHub Direct Commit Setup Modal */}
      {showGhModal && !isReadOnly && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveGhConfig}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CloudUpload className="w-5 h-5 text-emerald-600" />
                Direct GitHub Commit Setup
              </h2>
              <button
                type="button"
                onClick={() => setShowGhModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-semibold"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your token is stored only in this browser&apos;s local storage and is never uploaded to GitHub. Create a fine-grained token with{' '}
              <strong>Contents: Read and write</strong> permission for this repository.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Owner / Org</label>
                <input
                  type="text"
                  required
                  value={ghConfig.owner}
                  onChange={(e) => setGhConfig((c) => ({ ...c, owner: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Repository</label>
                <input
                  type="text"
                  required
                  value={ghConfig.repo}
                  onChange={(e) => setGhConfig((c) => ({ ...c, repo: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Branch</label>
                <input
                  type="text"
                  required
                  value={ghConfig.branch}
                  onChange={(e) => setGhConfig((c) => ({ ...c, branch: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Data File Path</label>
                <input
                  type="text"
                  required
                  value={ghConfig.path}
                  onChange={(e) => setGhConfig((c) => ({ ...c, path: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                GitHub Personal Access Token
              </label>
              <input
                type="password"
                required
                placeholder="github_pat_..."
                value={ghConfig.token}
                onChange={(e) => setGhConfig((c) => ({ ...c, token: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowGhModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                Save Settings
              </button>
            </div>
          </form>
        </div>
      )}

      {statusBanner.text && (
        <div className="max-w-7xl mx-auto px-4 pt-4">
          <div
            className={`px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 border ${
              statusBanner.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-sky-50 border-sky-200 text-sky-900'
            }`}
          >
            {statusBanner.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
            )}
            <span>{statusBanner.text}</span>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'scoring' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-6">
              {!isReadOnly && (
                <form
                  onSubmit={handleCreateRaceDay}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3"
                >
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-sky-600" />
                    New Race Day / Regatta
                  </h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Title</label>
                    <input
                      type="text"
                      required
                      value={newDayTitle}
                      onChange={(e) => setNewDayTitle(e.target.value)}
                      placeholder="e.g., Saturday Club Race"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
                      <input
                        type="date"
                        value={newDayDate}
                        onChange={(e) => setNewDayDate(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Location</label>
                      <input
                        type="text"
                        value={newDayVenue}
                        onChange={(e) => setNewDayVenue(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-slate-700 pt-1">
                    <input
                      type="checkbox"
                      checked={newDayRegatta}
                      onChange={(e) => setNewDayRegatta(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    Local Regatta (J/24 PHRF Spinnaker + Rhodes OD)
                  </label>
                  <button
                    type="submit"
                    className="w-full bg-sky-600 hover:bg-sky-500 text-white font-medium py-2 rounded-lg text-sm"
                  >
                    Create Race Day
                  </button>
                </form>
              )}

              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
                <h2 className="font-semibold text-slate-900 mb-2">Race Days</h2>
                {raceDays.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    No race days recorded yet. Use the form above to create your first race day.
                  </p>
                ) : (
                  raceDays.map((day) => {
                    const active = selectedDay?.id === day.id;
                    return (
                      <div
                        key={day.id}
                        className={`w-full p-3 rounded-lg border transition flex items-start justify-between gap-2 ${
                          active
                            ? 'bg-sky-50 border-sky-400 text-sky-950'
                            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedDayId(day.id)}
                          className="flex-1 text-left"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm">{day.title}</span>
                            {day.isRegatta && (
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                                Regatta
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {day.date} • {day.venue} • {day.races?.length || 0} races
                          </p>
                        </button>

                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => handleDeleteRaceDay(day.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete race day"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-6">
              {selectedDay ? (
                <>
                  <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">{selectedDay.title}</h2>
                        <p className="text-sm text-slate-500">
                          {selectedDay.date} • {selectedDay.venue}
                        </p>
                      </div>

                      {!isReadOnly && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => handleAddRaceToDay('Rhodes 19')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add Rhodes 19 Race
                          </button>
                          <button
                            onClick={() => handleAddRaceToDay('J/24')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add J/24 Race
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {(selectedDay.races || []).map((race) => {
                        const isSel = selectedRace?.id === race.id;
                        return (
                          <button
                            key={race.id}
                            onClick={() => setSelectedRaceId(race.id)}
                            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border ${
                              isSel
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {race.name}{' '}
                            <span className="text-xs opacity-75">({race.raceClass})</span>
                          </button>
                        );
                      })}
                    </div>

                    {!isReadOnly && selectedRace && (
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3">
                        <select
                          value={boatToAdd}
                          onChange={(e) => setBoatToAdd(e.target.value)}
                          className="flex-1 min-w-[240px] rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                        >
                          <option value="">Select a club boat to add to {selectedRace.name}...</option>
                          {boats.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.sailNumber} — {b.name} ({b.boatClass})
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={handleAddBoatToRace}
                          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
                        >
                          + Add Boat to Race
                        </button>
                      </div>
                    )}
                  </div>

                  {selectedRace ? (
                    <div className="space-y-4">
                      {selectedRace.entries.length === 0 ? (
                        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 text-sm">
                          No boats added to {selectedRace.name} yet. Choose a boat above to enter Skipper, Crew, and finish results.
                        </div>
                      ) : (
                        selectedRace.entries.map((entry) => {
                          const boat = boatMap[entry.boatId];
                          const computedPts = computeEntryPoints(entry, selectedRace.entries.length);
                          const crewList = entry.crewIds || ['', '', ''];

                          return (
                            <div
                              key={entry.boatId}
                              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-100">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-base text-slate-900">
                                      {boat?.sailNumber} — {boat?.name}
                                    </span>
                                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                      {boat?.boatClass}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    Calculated Race Points:{' '}
                                    <strong className="text-slate-900">{computedPts}</strong>
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                  <div>
                                    <label className="block text-[11px] font-medium text-slate-500">
                                      Finish Place
                                    </label>
                                    <input
                                      type="number"
                                      min="1"
                                      disabled={isReadOnly}
                                      value={entry.finishPos ?? ''}
                                      onChange={(e) =>
                                        updateEntryField(entry.boatId, (en) => ({
                                          ...en,
                                          finishPos: e.target.value ? Number(e.target.value) : '',
                                        }))
                                      }
                                      className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[11px] font-medium text-slate-500">
                                      RRS Code
                                    </label>
                                    <select
                                      disabled={isReadOnly}
                                      value={entry.rrsCode || 'FIN'}
                                      onChange={(e) =>
                                        updateEntryField(entry.boatId, (en) => ({
                                          ...en,
                                          rrsCode: e.target.value,
                                        }))
                                      }
                                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                                    >
                                      {RRS_CODES.map((code) => (
                                        <option key={code} value={code}>
                                          {code}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  {selectedRace.raceClass === 'J/24' && (
                                    <div>
                                      <label className="block text-[11px] font-medium text-slate-500">
                                        Class Fleet Size
                                      </label>
                                      <input
                                        type="number"
                                        min="2"
                                        disabled={isReadOnly}
                                        value={entry.fleetSizeOverride ?? 7}
                                        onChange={(e) =>
                                          updateEntryField(entry.boatId, (en) => ({
                                            ...en,
                                            fleetSizeOverride: e.target.value
                                              ? Number(e.target.value)
                                              : null,
                                          }))
                                        }
                                        className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                                      />
                                    </div>
                                  )}

                                  {!isReadOnly && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleSwapHelmWithFirstCrew(entry)}
                                        className="mt-4 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200"
                                      >
                                        <RefreshCw className="w-3.5 h-3.5" />
                                        Swap Skipper / Crew 1
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleRemoveBoatFromRace(entry.boatId)}
                                        className="mt-4 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                        title="Remove boat from race"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-sky-50/60 border border-sky-200/80 rounded-lg p-3">
                                  <label className="block text-xs font-bold text-sky-900 uppercase tracking-wide mb-1.5">
                                    Skipper (Helm)
                                  </label>
                                  <select
                                    disabled={isReadOnly}
                                    value={entry.skipperId || ''}
                                    onChange={(e) =>
                                      updateEntryField(entry.boatId, (en) => ({
                                        ...en,
                                        skipperId: e.target.value,
                                      }))
                                    }
                                    className="w-full min-w-[220px] rounded-lg border border-sky-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900"
                                  >
                                    <option value="">-- Select Skipper --</option>
                                    {members.map((m) => (
                                      <option key={m.id} value={m.id}>
                                        {m.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                {[0, 1, 2].map((idx) => (
                                  <div
                                    key={idx}
                                    className="bg-slate-50 border border-slate-200 rounded-lg p-3"
                                  >
                                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                                      Crew {idx + 1}
                                    </label>
                                    <select
                                      disabled={isReadOnly}
                                      value={crewList[idx] || ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        updateEntryField(entry.boatId, (en) => {
                                          const nextCrew = [...(en.crewIds || ['', '', ''])];
                                          nextCrew[idx] = val;
                                          return { ...en, crewIds: nextCrew };
                                        });
                                      }}
                                      className="w-full min-w-[220px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
                                    >
                                      <option value="">-- None --</option>
                                      {members.map((m) => (
                                        <option key={m.id} value={m.id}>
                                          {m.name}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ) : null}

                  <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                      <Award className="w-4 h-4 text-emerald-600" />
                      Race Committee (RC) Volunteers — Fleet Average Credit
                    </h3>
                    <p className="text-xs text-slate-500">
                      Volunteers selected here receive each race&apos;s fleet average points for this day.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {members.map((m) => {
                        const checked = (selectedDay.rcMemberIds || []).includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            disabled={isReadOnly}
                            onClick={() => toggleRcVolunteer(m.id)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                              checked
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {m.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500 text-sm">
                  Create a new Race Day on the left to start scoring with your 31 club members and 10 club boats.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'standings' && (
          <div className="space-y-8">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                Combined Member Standings (Low-Point Average)
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Lower average points indicate stronger finishes; includes Skipper, Crew, and Race Committee fleet-average credits.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                      <th className="py-2.5 pr-4">Rank</th>
                      <th className="py-2.5 pr-4">Member</th>
                      <th className="py-2.5 pr-4">Combined Avg</th>
                      <th className="py-2.5 pr-4">Rhodes 19 Avg</th>
                      <th className="py-2.5 pr-4">J/24 Avg</th>
                      <th className="py-2.5 pr-4">Starts (Skip / Crew)</th>
                      <th className="py-2.5">RC Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.memberList.map((row, idx) => (
                      <tr key={row.member.id} className="border-b border-slate-100">
                        <td className="py-2.5 pr-4 font-semibold">{idx + 1}</td>
                        <td className="py-2.5 pr-4 font-medium text-slate-900">{row.member.name}</td>
                        <td className="py-2.5 pr-4 font-bold text-sky-700">
                          {row.avgPoints !== null ? row.avgPoints.toFixed(2) : '—'}
                        </td>
                        <td className="py-2.5 pr-4">
                          {row.rhodesAvg !== null ? row.rhodesAvg.toFixed(2) : '—'}
                        </td>
                        <td className="py-2.5 pr-4">
                          {row.j24Avg !== null ? row.j24Avg.toFixed(2) : '—'}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-600">
                          {row.racesSailed} ({row.skipperRaces} / {row.crewRaces})
                        </td>
                        <td className="py-2.5 text-emerald-700 font-medium">{row.rcDays}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Boat Rankings by Class</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {['Rhodes 19', 'J/24'].map((cls) => {
                  const classBoats = analytics.boatList.filter((b) => b.boat.boatClass === cls);
                  return (
                    <div key={cls} className="border border-slate-200 rounded-xl p-4">
                      <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <Ship className="w-4 h-4 text-sky-600" />
                        {cls} Class
                      </h3>
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs text-slate-500">
                            <th className="pb-2">#</th>
                            <th className="pb-2">Boat</th>
                            <th className="pb-2">Starts</th>
                            <th className="pb-2">Avg Pts</th>
                          </tr>
                        </thead>
                        <tbody>
                          {classBoats.map((item, i) => (
                            <tr key={item.boat.id} className="border-b border-slate-100">
                              <td className="py-2 font-semibold">{i + 1}</td>
                              <td className="py-2">
                                <span className="font-semibold">{item.boat.sailNumber}</span>{' '}
                                <span className="text-slate-600">{item.boat.name}</span>
                              </td>
                              <td className="py-2">{item.starts}</td>
                              <td className="py-2 font-bold text-sky-700">
                                {item.avgPoints !== null ? item.avgPoints.toFixed(2) : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'roster' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900">Club Members ({members.length} / 50)</h2>
              </div>

              {!isReadOnly && (
                <>
                  <form onSubmit={handleAddMember} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add single member full name"
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={newMemberClass}
                      onChange={(e) => setNewMemberClass(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
                    >
                      <option value="Both">Both</option>
                      <option value="Rhodes 19">Rhodes 19</option>
                      <option value="J/24">J/24</option>
                    </select>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium"
                    >
                      Add
                    </button>
                  </form>

                  <form
                    onSubmit={handleBulkImportMembers}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <FileSpreadsheet className="w-4 h-4 text-sky-600" />
                        Bulk Import Members (Paste List or CSV)
                      </span>
                      <label className="text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer underline">
                        Choose .csv / .txt file
                        <input
                          type="file"
                          accept=".csv,.txt,text/csv,text/plain"
                          onChange={handleCsvFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Paste one name per line from Excel/Sheets, or include class after a comma (e.g.,{' '}
                      <code>Jane Doe, Rhodes 19</code>). Duplicates are skipped automatically.
                    </p>
                    <textarea
                      rows={4}
                      value={bulkMembersText}
                      onChange={(e) => setBulkMembersText(e.target.value)}
                      placeholder={'Jane Doe\nJohn Smith, Rhodes 19\nRobert Hayes, J/24'}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span>Default class:</span>
                        <select
                          value={bulkDefaultClass}
                          onChange={(e) => setBulkDefaultClass(e.target.value)}
                          className="rounded-lg border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="Both">Both</option>
                          <option value="Rhodes 19">Rhodes 19</option>
                          <option value="J/24">J/24</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                      >
                        Import Members
                      </button>
                    </div>
                  </form>
                </>
              )}

              <ul className="divide-y divide-slate-100 text-sm max-h-[460px] overflow-y-auto">
                {members.map((m) => (
                  <li key={m.id} className="py-2 flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800">{m.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {m.preferredClass}
                      </span>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMember(m.id)}
                          className="text-slate-400 hover:text-rose-600 p-1"
                          title="Remove member"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h2 className="font-bold text-slate-900">Club Boats ({boats.length} / 10)</h2>
              {!isReadOnly && (
                <form onSubmit={handleAddBoat} className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    placeholder="Sail # (e.g. 1988)"
                    value={newSailNum}
                    onChange={(e) => setNewSailNum(e.target.value)}
                    className="w-36 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Boat name"
                    value={newBoatName}
                    onChange={(e) => setNewBoatName(e.target.value)}
                    className="flex-1 min-w-[140px] rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <select
                    value={newBoatClass}
                    onChange={(e) => setNewBoatClass(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
                  >
                    <option value="Rhodes 19">Rhodes 19</option>
                    <option value="J/24">J/24</option>
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium"
                  >
                    Add
                  </button>
                </form>
              )}
              <ul className="divide-y divide-slate-100 text-sm">
                {boats.map((b) => (
                  <li key={b.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-slate-900">{b.sailNumber}</span>{' '}
                      <span className="text-slate-600">— {b.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {b.boatClass}
                      </span>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => handleDeleteBoat(b.id)}
                          className="text-slate-400 hover:text-rose-600 p-1"
                          title="Remove boat"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
