"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { LIMITS } from "@/config/limits";
import {
  buildRowsFromGrid,
  detectLikelyHeaderRow,
  parseCsvString,
  parseDatasetFile,
} from "@/lib/analysis/parser";
import {
  buildWorkingView,
  EMPTY_TRANSFORM_STATE,
} from "@/lib/analysis/transforms";
import type {
  AnalysisHistoryEntry,
  ColumnType,
  MissingValueRule,
  RawDataset,
  RowFilterRule,
  SortRule,
  TransformState,
  WorkingView,
} from "@/lib/analysis/types";

const SAMPLE_OPERATIONS_CSV = `order_id,order_date,region,channel,category,units,unit_price,net_revenue,fulfilment_days,returned
ORD-1001,2026-09-02,EMEA,Direct Freight,Sensors,12,185.00,2220.00,3.2,false
ORD-1002,2026-09-05,North America,Regional Hub,Controllers,8,420.00,3360.00,2.8,false
ORD-1003,2026-09-08,APAC,Partner Courier,Sensors,15,185.00,2775.00,5.1,false
ORD-1004,2026-09-12,EMEA,Regional Hub,Gateways,4,640.00,2560.00,3.9,true
ORD-1005,2026-09-19,North America,Direct Freight,Controllers,10,420.00,4200.00,2.4,false
ORD-1006,2026-10-03,EMEA,Direct Freight,Gateways,6,640.00,3840.00,4.5,false
ORD-1007,2026-10-08,LATAM,Partner Courier,Sensors,9,185.00,1665.00,6.2,false
ORD-1008,2026-10-14,APAC,Regional Hub,Controllers,14,420.00,5880.00,3.4,false
ORD-1009,2026-10-21,North America,Regional Hub,Gateways,5,640.00,,2.9,false
ORD-1010,2026-10-27,EMEA,Partner Courier,Sensors,20,185.00,3700.00,4.8,true
ORD-1011,2026-11-04,APAC,Direct Freight,Gateways,7,640.00,4480.00,3.7,false
ORD-1012,2026-11-11,LATAM,Regional Hub,Controllers,11,420.00,4620.00,5.5,false
ORD-1013,2026-11-18,North America,Direct Freight,Sensors,18,185.00,3330.00,2.1,false
ORD-1014,2026-11-24,EMEA,Direct Freight,Controllers,16,420.00,6720.00,3.0,false`;

interface WorkspaceContextValue {
  dataset: RawDataset | null;
  pendingFile: File | null;
  transforms: TransformState;
  workingView: WorkingView | null;
  history: AnalysisHistoryEntry[];
  isConfirmed: boolean;
  loadFile: (file: File) => Promise<void>;
  loadSampleDataset: () => void;
  selectSheet: (sheetName: string) => Promise<void>;
  setHeaderRowIndex: (headerRowIndex: number) => void;
  confirmDataset: () => void;
  clearDataset: () => void;
  renameColumn: (columnId: string, newName: string) => void;
  toggleExcludeColumn: (columnId: string) => void;
  setColumnType: (columnId: string, nextType: ColumnType) => void;
  addFilter: (filter: Omit<RowFilterRule, "id">) => void;
  removeFilter: (filterId: string) => void;
  setMissingRule: (rule: MissingValueRule) => void;
  setSort: (sort: SortRule | null) => void;
  resetTransforms: () => void;
  recordHistory: (
    kind: AnalysisHistoryEntry["kind"],
    title: string,
    summary: string
  ) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [dataset, setDataset] = useState<RawDataset | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [transforms, setTransforms] = useState<TransformState>(EMPTY_TRANSFORM_STATE);
  const [history, setHistory] = useState<AnalysisHistoryEntry[]>([]);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const recordHistory = useCallback(
    (kind: AnalysisHistoryEntry["kind"], title: string, summary: string) => {
      setHistory((prev) =>
        [
          {
            id: crypto.randomUUID(),
            timestamp: new Date().toLocaleTimeString(),
            kind,
            title,
            summary,
          },
          ...prev,
        ].slice(0, LIMITS.analysis.maxHistoryEntries)
      );
    },
    []
  );

  const loadFile = useCallback(
    async (file: File) => {
      const parsed = await parseDatasetFile(file);
      setPendingFile(file);
      setDataset(parsed);
      setTransforms(EMPTY_TRANSFORM_STATE);
      setIsConfirmed(false);
      recordHistory(
        "overview",
        `Loaded ${parsed.fileName}`,
        `${parsed.rows.length.toLocaleString()} rows × ${parsed.headers.length} columns (${parsed.format.toUpperCase()})`
      );
    },
    [recordHistory]
  );

  const loadSampleDataset = useCallback(() => {
    const parsed = parseCsvString(
      SAMPLE_OPERATIONS_CSV,
      "sample-operations-orders.csv",
      true
    );
    setPendingFile(null);
    setDataset(parsed);
    setTransforms(EMPTY_TRANSFORM_STATE);
    setIsConfirmed(true);
    recordHistory(
      "overview",
      "Loaded sample dataset",
      `${parsed.rows.length} rows × ${parsed.headers.length} columns (explicit sample CSV)`
    );
  }, [recordHistory]);

  const selectSheet = useCallback(
    async (sheetName: string) => {
      if (!pendingFile) return;
      const parsed = await parseDatasetFile(pendingFile, { sheetName });
      setDataset(parsed);
      setTransforms(EMPTY_TRANSFORM_STATE);
      setIsConfirmed(false);
      recordHistory(
        "overview",
        `Selected worksheet "${sheetName}"`,
        `${parsed.rows.length.toLocaleString()} rows × ${parsed.headers.length} columns`
      );
    },
    [pendingFile, recordHistory]
  );

  const setHeaderRowIndex = useCallback(
    (headerRowIndex: number) => {
      if (!dataset) return;
      const safeIdx = Math.max(
        0,
        Math.min(headerRowIndex, Math.max(0, dataset.rawGrid.length - 1))
      );
      if (pendingFile) {
        // Re-parse full file with new header row so no rows past rawGrid preview are dropped
        void parseDatasetFile(pendingFile, {
          sheetName: dataset.selectedSheet,
          headerRowIndex: safeIdx,
        }).then((parsed) => {
          setDataset(parsed);
          setTransforms(EMPTY_TRANSFORM_STATE);
        });
      } else {
        const rebuilt = buildRowsFromGrid(dataset.rawGrid, safeIdx);
        setDataset({
          ...dataset,
          headerRowIndex: safeIdx,
          headers: rebuilt.headers,
          rows: rebuilt.rows,
          warnings: rebuilt.warnings,
        });
        setTransforms(EMPTY_TRANSFORM_STATE);
      }
    },
    [dataset, pendingFile]
  );

  const confirmDataset = useCallback(() => {
    setIsConfirmed(true);
    if (dataset) {
      recordHistory(
        "overview",
        "Confirmed dataset intake",
        `${dataset.fileName} (${dataset.rows.length.toLocaleString()} rows)`
      );
    }
  }, [dataset, recordHistory]);

  const clearDataset = useCallback(() => {
    setDataset(null);
    setPendingFile(null);
    setTransforms(EMPTY_TRANSFORM_STATE);
    setHistory([]);
    setIsConfirmed(false);
  }, []);

  const renameColumn = useCallback((columnId: string, newName: string) => {
    setTransforms((prev) => ({
      ...prev,
      renamedColumns: { ...prev.renamedColumns, [columnId]: newName },
    }));
  }, []);

  const toggleExcludeColumn = useCallback((columnId: string) => {
    setTransforms((prev) => {
      const exists = prev.excludedColumnIds.includes(columnId);
      return {
        ...prev,
        excludedColumnIds: exists
          ? prev.excludedColumnIds.filter((id) => id !== columnId)
          : [...prev.excludedColumnIds, columnId],
      };
    });
  }, []);

  const setColumnType = useCallback((columnId: string, nextType: ColumnType) => {
    setTransforms((prev) => ({
      ...prev,
      typeOverrides: { ...prev.typeOverrides, [columnId]: nextType },
    }));
  }, []);

  const addFilter = useCallback((filter: Omit<RowFilterRule, "id">) => {
    setTransforms((prev) => ({
      ...prev,
      filters: [...prev.filters, { ...filter, id: crypto.randomUUID() }],
    }));
  }, []);

  const removeFilter = useCallback((filterId: string) => {
    setTransforms((prev) => ({
      ...prev,
      filters: prev.filters.filter((f) => f.id !== filterId),
    }));
  }, []);

  const setMissingRule = useCallback((rule: MissingValueRule) => {
    setTransforms((prev) => ({
      ...prev,
      missingRules: { ...prev.missingRules, [rule.columnId]: rule },
    }));
  }, []);

  const setSort = useCallback((sort: SortRule | null) => {
    setTransforms((prev) => ({ ...prev, sort }));
  }, []);

  const resetTransforms = useCallback(() => {
    setTransforms(EMPTY_TRANSFORM_STATE);
    recordHistory("overview", "Reset working view", "Restored original imported columns and rows");
  }, [recordHistory]);

  const workingView = useMemo(() => {
    if (!dataset) return null;
    return buildWorkingView(dataset, transforms);
  }, [dataset, transforms]);

  const value: WorkspaceContextValue = {
    dataset,
    pendingFile,
    transforms,
    workingView,
    history,
    isConfirmed,
    loadFile,
    loadSampleDataset,
    selectSheet,
    setHeaderRowIndex: (idx) => {
      if (!dataset) return;
      const clamped = Number.isNaN(idx) ? detectLikelyHeaderRow(dataset.rawGrid) : idx;
      setHeaderRowIndex(clamped);
    },
    confirmDataset,
    clearDataset,
    renameColumn,
    toggleExcludeColumn,
    setColumnType,
    addFilter,
    removeFilter,
    setMissingRule,
    setSort,
    resetTransforms,
    recordHistory,
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider.");
  }
  return ctx;
}
