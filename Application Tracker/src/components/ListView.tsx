import { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronRight, Plus, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Application, Country, Ladder, Status } from '../types';
import { COUNTRIES, COUNTRY_FLAGS, LADDERS, STATUSES, TIER_ORDER } from '../types';
import ApplicationCard from './ApplicationCard';

interface Props {
  applications: Application[];
  onSelectApp: (id: string) => void;
  onAddApp: () => void;
  onEditApp: (id: string) => void;
}

type SortKey = 'deadline' | 'tier' | 'status' | 'country';
type CountryFilter = Country | 'All';
type LadderFilter = Ladder | 'All';
type StatusFilter = Status | 'All';

const LADDER_ORDER_MAP: Record<Ladder, number> = { '冲刺+': 0, '冲刺': 1, '主申+': 2, '主申': 3, '保底': 4 };
const STATUS_ORDER_MAP: Record<Status, number> = { '规划中': 0, '材料准备': 1, '已提交': 2, Waitlist: 3, '已录取': 4, '已拒绝': 5 };

export default function ListView({ applications, onSelectApp, onAddApp }: Props) {
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState<CountryFilter>('All');
  const [ladderFilter, setLadderFilter] = useState<LadderFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortBy, setSortBy] = useState<SortKey>('deadline');
  const [collapsed, setCollapsed] = useState<Set<Country>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let result = applications;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(a =>
        a.school.toLowerCase().includes(q) || a.program.toLowerCase().includes(q)
      );
    }
    if (countryFilter !== 'All') result = result.filter(a => a.country === countryFilter);
    if (ladderFilter !== 'All') result = result.filter(a => a.ladder === ladderFilter);
    if (statusFilter !== 'All') result = result.filter(a => a.status === statusFilter);

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case 'deadline':
          return (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31');
        case 'tier':
          return (TIER_ORDER[a.tier] - TIER_ORDER[b.tier]) || LADDER_ORDER_MAP[a.ladder] - LADDER_ORDER_MAP[b.ladder];
        case 'status':
          return STATUS_ORDER_MAP[a.status] - STATUS_ORDER_MAP[b.status];
        case 'country':
          return a.country.localeCompare(b.country) || LADDER_ORDER_MAP[a.ladder] - LADDER_ORDER_MAP[b.ladder];
        default: return 0;
      }
    });
  }, [applications, search, countryFilter, ladderFilter, statusFilter, sortBy]);

  const grouped = useMemo(() => {
    const map: Partial<Record<Country, Application[]>> = {};
    filtered.forEach(a => {
      if (!map[a.country]) map[a.country] = [];
      map[a.country]!.push(a);
    });
    return map;
  }, [filtered]);

  const toggleCollapse = (c: Country) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      next.has(c) ? next.delete(c) : next.add(c);
      return next;
    });
  };

  const visibleCountries = COUNTRIES.filter(c => grouped[c]?.length);

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Applications</h1>
        <button
          onClick={onAddApp}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={16} /> Add
        </button>
      </div>

      {/* Search + filters */}
      <div className="space-y-3 mb-5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search school or program…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
          <button
            onClick={() => setShowFilters(v => !v)}
            className={`px-3 py-2 rounded-lg border text-sm flex items-center gap-1.5 transition-colors ${
              showFilters
                ? 'border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400'
                : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-900'
            }`}
          >
            <SlidersHorizontal size={14} /> Filters
          </button>
        </div>

        {/* Country tabs */}
        <div className="flex gap-1.5 flex-wrap">
          {(['All', ...COUNTRIES] as (CountryFilter)[]).map(c => (
            <button
              key={c}
              onClick={() => setCountryFilter(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                countryFilter === c
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {c === 'All' ? 'All' : `${COUNTRY_FLAGS[c]} ${c}`}
            </button>
          ))}
        </div>

        {/* Expandable extra filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-2 space-y-3">
                {/* Ladder filter */}
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">Ladder</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {(['All', ...LADDERS] as (LadderFilter)[]).map(l => (
                      <button key={String(l)} onClick={() => setLadderFilter(l)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          ladderFilter === l
                            ? 'bg-blue-600 text-white'
                            : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50'
                        }`}>
                        {String(l)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status filter */}
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">Status</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {(['All', ...STATUSES] as (StatusFilter)[]).map(s => (
                      <button key={String(s)} onClick={() => setStatusFilter(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          statusFilter === s
                            ? 'bg-blue-600 text-white'
                            : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50'
                        }`}>
                        {String(s)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">Sort by</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {(['deadline', 'tier', 'status', 'country'] as SortKey[]).map(s => (
                      <button key={s} onClick={() => setSortBy(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                          sortBy === s
                            ? 'bg-blue-600 text-white'
                            : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50'
                        }`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grouped sections */}
      {visibleCountries.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">No applications found</p>
          <p className="text-sm mt-1">Try adjusting your filters or add a new application</p>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleCountries.map(country => {
            const apps = grouped[country] ?? [];
            const isCollapsed = collapsed.has(country);
            return (
              <div key={country}>
                <button
                  onClick={() => toggleCollapse(country)}
                  className="w-full flex items-center gap-2 text-left mb-3 group"
                >
                  {isCollapsed ? <ChevronRight size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  <span className="text-base">{COUNTRY_FLAGS[country]}</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{country}</span>
                  <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">{apps.length}</span>
                </button>

                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                        {apps.map(app => (
                          <ApplicationCard
                            key={app.id}
                            app={app}
                            onClick={() => onSelectApp(app.id)}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
