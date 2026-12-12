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
  AlertCircle,
  Ship,
  Share2,
} from 'lucide-react';

const RRS_CODES = ['FIN', 'OCS', 'DSQ', 'DNF', 'DNS', 'RET', 'DNC', 'ZFP', 'RDG'];

const INITIAL_BOATS = [
  { id: 'b-101', sailNumber: 'R19-101', name: 'Sea Lark', boatClass: 'Rhodes 19', active: true },
  { id: 'b-102', sailNumber: 'R19-102', name: 'Marsh Hen', boatClass: 'Rhodes 19', active: true },
  { id: 'b-103', sailNumber: 'R19-103', name: 'Skidaway Breeze', boatClass: 'Rhodes 19', active: true },
  { id: 'b-104', sailNumber: 'R19-104', name: 'Osprey', boatClass: 'Rhodes 19', active: true },
  { id: 'b-105', sailNumber: 'R19-105', name: 'Tidewater', boatClass: 'Rhodes 19', active: true },
  { id: 'b-106', sailNumber: 'R19-106', name: 'Salt Marsh', boatClass: 'Rhodes 19', active: true },
  { id: 'b-107', sailNumber: 'R19-107', name: 'Wassaw Star', boatClass: 'Rhodes 19', active: true },
  { id: 'b-108', sailNumber: 'R19-108', name: 'Live Oak', boatClass: 'Rhodes 19', active: true },
  { id: 'b-201', sailNumber: 'J24-201', name: 'Windward', boatClass: 'J/24', active: true },
  { id: 'b-202', sailNumber: 'J24-202', name: 'J-Hawk', boatClass: 'J/24', active: true },
];

const INITIAL_MEMBERS = [
  { id: 'm-1', name: 'Doug Powelson', preferredClass: 'Both', active: true },
  { id: 'm-2', name: 'Lynn Powelson', preferredClass: 'Both', active: true },
  { id: 'm-3', name: 'Sarah Jenkins', preferredClass: 'Rhodes 19', active: true },
  { id: 'm-4', name: 'David Miller', preferredClass: 'Rhodes 19', active: true },
  { id: 'm-5', name: 'Claire Bennett', preferredClass: 'Rhodes 19', active: true },
  { id: 'm-6', name: 'Robert Hayes', preferredClass: 'J/24', active: true },
  { id: 'm-7', name: 'Patricia Alvarez', preferredClass: 'J/24', active: true },
  { id: 'm-8', name: 'Thomas Brooks', preferredClass: 'Both', active: true },
  { id: 'm-9', name: 'Karen Coleman', preferredClass: 'Rhodes 19', active: true },
  { id: 'm-10', name: 'James Foster', preferredClass: 'Rhodes 19', active: true },
  { id: 'm-11', name: 'Nancy Gallagher', preferredClass: 'Both', active: true },
  { id: 'm-12', name: 'William Hughes', preferredClass: 'J/24', active: true },
  { id: 'm-13', name: 'Elizabeth Kelly', preferredClass: 'Rhodes 19', active: true },
  { id: 'm-14', name: 'Michael Long', preferredClass: 'Rhodes 19', active: true },
  { id: 'm-15', name: 'Susan Morales', preferredClass: 'Both', active: true },
  { id: 'm-16', name: 'Charles Nelson', preferredClass: 'Rhodes 19', active: true },
];

const INITIAL_RACE_DAYS = [
  {
    id: 'rd-1',
    date: '2026-10-17',
    title: 'Fall Weekend Club Series #1',
    venue: 'Landings Harbor / Skidaway River',
    isRegatta: false,
    rcMemberIds: ['m-10', 'm-13'],
    races: [
      {
        id: 'r-101',
        name: 'R1',
        raceClass: 'Rhodes 19',
        entries: [
          { boatId: 'b-101', skipperId: 'm-1', crewIds: ['m-2', 'm-3'], finishPos: 1, rrsCode: 'FIN', fleetSizeOverride: null },
          { boatId: 'b-102', skipperId: 'm-4', crewIds: ['m-5', 'm-9'], finishPos: 2, rrsCode: 'FIN', fleetSizeOverride: null },
          { boatId: 'b-103', skipperId: 'm-8', crewIds: ['m-11', 'm-14'], finishPos: 3, rrsCode: 'FIN', fleetSizeOverride: null },
          { boatId: 'b-104', skipperId: 'm-15', crewIds: ['m-16', ''], finishPos: 4, rrsCode: 'FIN', fleetSizeOverride: null },
        ],
      },
      {
        id: 'r-102',
        name: 'R2',
        raceClass: 'Rhodes 19',
        entries: [
          { boatId: 'b-101', skipperId: 'm-2', crewIds: ['m-1', 'm-3'], finishPos: 2, rrsCode: 'FIN', fleetSizeOverride: null },
          { boatId: 'b-102', skipperId: 'm-5', crewIds: ['m-4', 'm-9'], finishPos: 1, rrsCode: 'FIN', fleetSizeOverride: null },
          { boatId: 'b-103', skipperId: 'm-11', crewIds: ['m-8', 'm-14'], finishPos: 4, rrsCode: 'FIN', fleetSizeOverride: null },
          { boatId: 'b-104', skipperId: 'm-16', crewIds: ['m-15', ''], finishPos: 3, rrsCode: 'FIN', fleetSizeOverride: null },
        ],
      },
    ],
  },
  {
    id: 'rd-2',
    date: '2026-11-07',
    title: 'Wassaw & McIntosh Cup Regatta',
    venue: 'Wassaw Sound / Local Regatta',
    isRegatta: true,
    rcMemberIds: ['m-14'],
    races: [
      {
        id: 'r-201',
        name: 'R1 - J/24 Spinnaker',
        raceClass: 'J/24',
        entries: [
          { boatId: 'b-201', skipperId: 'm-6', crewIds: ['m-7', 'm-12', 'm-8'], finishPos: 2, rrsCode: 'FIN', fleetSizeOverride: 7 },
          { boatId: 'b-202', skipperId: 'm-12', crewIds: ['m-1', 'm-15', ''], finishPos: 5, rrsCode: 'FIN', fleetSizeOverride: 7 },
        ],
      },
      {
        id: 'r-202',
        name: 'R1 - Rhodes 19 OD',
        raceClass: 'Rhodes 19',
        entries: [
          { boatId: 'b-101', skipperId: 'm-1', crewIds: ['m-2', 'm-4'], finishPos: 1, rrsCode: 'FIN', fleetSizeOverride: null },
          { boatId: 'b-105', skipperId: 'm-3', crewIds: ['m-5', 'm-9'], finishPos: 3, rrsCode: 'FIN', fleetSizeOverride: null },
          { boatId: 'b-106', skipperId: 'm-10', crewIds: ['m-11', 'm-16'], finishPos: 2, rrsCode: 'OCS', fleetSizeOverride: null },
        ],
      },
    ],
  },
];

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
  // Standard RRS low-point penalty for OCS, DSQ, DNF, DNS, RET, DNC: starters + 1
  return effectiveFleet + 1;
}

export default function App() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialReadOnly = urlParams.get('mode') === 'view';

  const [isReadOnly, setIsReadOnly] = useState(initialReadOnly);
  const [activeTab, setActiveTab] = useState('scoring');
  const [dataSourceLabel, setDataSourceLabel] = useState('Sample Data');
  const [statusMessage, setStatusMessage] = useState('');

  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [boats, setBoats] = useState(INITIAL_BOATS);
  const [raceDays, setRaceDays] = useState(INITIAL_RACE_DAYS);

  const [selectedDayId, setSelectedDayId] = useState(INITIAL_RACE_DAYS[0].id);
  const [selectedRaceId, setSelectedRaceId] = useState(INITIAL_RACE_DAYS[0].races[0].id);
  const [boatToAdd, setBoatToAdd] = useState('');

  const [newDayTitle, setNewDayTitle] = useState('');
  const [newDayDate, setNewDayDate] = useState(new Date().toISOString().slice(0, 10));
  const [newDayVenue, setNewDayVenue] = useState('Landings Harbor');
  const [newDayRegatta, setNewDayRegatta] = useState(false);

  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberClass, setNewMemberClass] = useState('Both');

  const [newSailNum, setNewSailNum] = useState('');
  const [newBoatName, setNewBoatName] = useState('');
  const [newBoatClass, setNewBoatClass] = useState('Rhodes 19');

  const notify = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  useEffect(() => {
    let active = true;
    fetch('./data/race-data.json', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('No static JSON file');
        return res.json();
      })
      .then((json) => {
        if (!active || !json) return;
        const hasRealData =
          (Array.isArray(json.members) && json.members.length > 0) ||
          (Array.isArray(json.raceDays) && json.raceDays.length > 0);
        if (hasRealData) {
          if (Array.isArray(json.members) && json.members.length > 0) setMembers(json.members);
          if (Array.isArray(json.boats) && json.boats.length > 0) setBoats(json.boats);
          if (Array.isArray(json.raceDays) && json.raceDays.length > 0) {
            setRaceDays(json.raceDays);
            setSelectedDayId(json.raceDays[0].id);
            if (json.raceDays[0].races?.[0]?.id) {
              setSelectedRaceId(json.raceDays[0].races[0].id);
            }
          }
          setDataSourceLabel('./data/race-data.json');
        }
      })
      .catch(() => {
        setDataSourceLabel('Built-in Club Sample');
      });
    return () => {
      active = false;
    };
  }, []);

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

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const boatMap = useMemo(() => {
    const map = {};
    boats.forEach((b) => {
      map[b.id] = b;
    });
    return map;
  }, [boats]);

  // Compute race points, boat rankings by class, and member combined & class-specific averages (including RC duty)
  const analytics = useMemo(() => {
    const boatStats = {};
    boats.forEach((b) => {
      boatStats[b.id] = {
        boat: b,
        starts: 0,
        totalPoints: 0,
        avgPoints: null,
        finishes: [],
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
            boatStats[entry.boatId].finishes.push({
              dayTitle: day.title,
              raceName: race.name,
              pts,
              code: entry.rrsCode || 'FIN',
              pos: entry.finishPos,
            });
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

      // Credit Race Committee volunteers with fleet average for each race on that day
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
    notify('Created new race day. Add boats and assign skippers/crew below.');
  };

  const handleAddRaceToDay = (raceClass = 'Rhodes 19') => {
    if (isReadOnly || !selectedDay) return;
    const nextNum = (selectedDay.races?.length || 0) + 1;
    const newRace = {
      id: `r-${Date.now()}`,
      name: `R${nextNum}${raceClass === 'J/24' ? ' - J/24' : ''}`,
      raceClass,
      entries: [],
    };
    setRaceDays((prev) =>
      prev.map((d) => (d.id === selectedDay.id ? { ...d, races: [...d.races, newRace] } : d))
    );
    setSelectedRaceId(newRace.id);
    notify(`Added ${newRace.name}`);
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
            r.id === selectedRace.id ? { ...r, entries: [...r.entries, newEntry] } : r
          ),
        };
      })
    );
    setBoatToAdd('');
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
    notify('Added club member.');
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
    notify('Added boat to fleet.');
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
    notify('Downloaded race-data.json — commit this file to public/data/race-data.json on GitHub.');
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
        if (Array.isArray(parsed.raceDays)) set
