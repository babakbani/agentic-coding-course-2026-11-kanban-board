// API client for the FastAPI backend.
//
// The backend speaks snake_case JSON (column_id, created_at); the frontend
// types in @/types/board are camelCase (columnId, createdAt). Responses are
// converted here so nothing else has to know. Request payload types are
// already snake_case and are sent as they are.

import type {
  Board,
  BoardSummary,
  Card,
  Column,
  CreateBoardPayload,
  CreateCardPayload,
  CreateColumnPayload,
  CreateLabelPayload,
  Label,
  MoveCardPayload,
  UpdateBoardPayload,
  UpdateCardPayload,
  UpdateColumnPayload,
} from "@/types/board";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ---------------------------------------------------------------------------
// Backend response shapes
// ---------------------------------------------------------------------------

interface ApiLabel {
  id: string;
  board_id: string;
  name: string;
  color: string;
}

interface ApiCard {
  id: string;
  column_id: string;
  title: string;
  description: string | null;
  position: number;
  assignee_id: string | null;
  due_date: string | null;
  emoji: string | null;
  alarm_at: string | null;
  created_at: string;
  updated_at: string;
  labels: ApiLabel[];
}

interface ApiColumn {
  id: string;
  board_id: string;
  title: string;
  position: number;
  color: string | null;
  cards: ApiCard[];
}

interface ApiBoardSummary {
  id: string;
  title: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

interface ApiBoard extends ApiBoardSummary {
  columns: ApiColumn[];
  labels: ApiLabel[];
}

// ---------------------------------------------------------------------------
// Converters
// ---------------------------------------------------------------------------

const toLabel = (l: ApiLabel): Label => ({ id: l.id, name: l.name, color: l.color });

const toCard = (c: ApiCard): Card => ({
  id: c.id,
  columnId: c.column_id,
  title: c.title,
  description: c.description ?? undefined,
  position: c.position,
  labels: c.labels.map(toLabel),
  assigneeId: c.assignee_id ?? undefined,
  dueDate: c.due_date ?? undefined,
  emoji: c.emoji ?? undefined,
  alarmAt: c.alarm_at ?? undefined,
  createdAt: c.created_at,
  updatedAt: c.updated_at,
});

const toColumn = (c: ApiColumn): Column => ({
  id: c.id,
  boardId: c.board_id,
  title: c.title,
  position: c.position,
  color: c.color ?? undefined,
  cards: [...c.cards].sort((a, b) => a.position - b.position).map(toCard),
});

const toBoardSummary = (b: ApiBoardSummary): BoardSummary => ({
  id: b.id,
  title: b.title,
  ownerId: b.owner_id,
  createdAt: b.created_at,
  updatedAt: b.updated_at,
});

const toBoard = (b: ApiBoard): Board => ({
  ...toBoardSummary(b),
  columns: [...b.columns].sort((a, c) => a.position - c.position).map(toColumn),
  labels: b.labels.map(toLabel),
});

// ---------------------------------------------------------------------------
// Request helper
// ---------------------------------------------------------------------------

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL}/api${path}`, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") detail = data.detail;
    } catch {
      // body was not JSON; keep the status line
    }
    throw new Error(detail);
  }

  // 204 No Content (deletes, label detach)
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Health (outside /api)
// ---------------------------------------------------------------------------

export async function getHealth(): Promise<{ status: string }> {
  const res = await fetch(`${API_URL}/health`);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

// ---------------------------------------------------------------------------
// Boards
// ---------------------------------------------------------------------------

export async function getBoards(): Promise<BoardSummary[]> {
  return (await request<ApiBoardSummary[]>("GET", "/boards")).map(toBoardSummary);
}

export async function getBoard(boardId: string): Promise<Board> {
  return toBoard(await request<ApiBoard>("GET", `/boards/${boardId}`));
}

export async function createBoard(payload: CreateBoardPayload): Promise<Board> {
  return toBoard(await request<ApiBoard>("POST", "/boards", payload));
}

export async function updateBoard(boardId: string, payload: UpdateBoardPayload): Promise<Board> {
  return toBoard(await request<ApiBoard>("PATCH", `/boards/${boardId}`, payload));
}

export async function deleteBoard(boardId: string): Promise<void> {
  await request<void>("DELETE", `/boards/${boardId}`);
}

// ---------------------------------------------------------------------------
// Columns
// ---------------------------------------------------------------------------

export async function createColumn(boardId: string, payload: CreateColumnPayload): Promise<Column> {
  return toColumn(await request<ApiColumn>("POST", `/boards/${boardId}/columns`, payload));
}

export async function updateColumn(columnId: string, payload: UpdateColumnPayload): Promise<Column> {
  return toColumn(await request<ApiColumn>("PATCH", `/columns/${columnId}`, payload));
}

export async function deleteColumn(columnId: string): Promise<void> {
  await request<void>("DELETE", `/columns/${columnId}`);
}

// ---------------------------------------------------------------------------
// Cards
// ---------------------------------------------------------------------------

export async function createCard(columnId: string, payload: CreateCardPayload): Promise<Card> {
  return toCard(await request<ApiCard>("POST", `/columns/${columnId}/cards`, payload));
}

export async function updateCard(cardId: string, payload: UpdateCardPayload): Promise<Card> {
  return toCard(await request<ApiCard>("PATCH", `/cards/${cardId}`, payload));
}

export async function moveCard(cardId: string, payload: MoveCardPayload): Promise<Card> {
  return toCard(await request<ApiCard>("PATCH", `/cards/${cardId}/move`, payload));
}

export async function deleteCard(cardId: string): Promise<void> {
  await request<void>("DELETE", `/cards/${cardId}`);
}

// ---------------------------------------------------------------------------
// Labels
// ---------------------------------------------------------------------------

export async function createLabel(boardId: string, payload: CreateLabelPayload): Promise<Label> {
  return toLabel(await request<ApiLabel>("POST", `/boards/${boardId}/labels`, payload));
}

export async function addLabelToCard(cardId: string, labelId: string): Promise<Card> {
  return toCard(await request<ApiCard>("POST", `/cards/${cardId}/labels/${labelId}`));
}

export async function removeLabelFromCard(cardId: string, labelId: string): Promise<void> {
  await request<void>("DELETE", `/cards/${cardId}/labels/${labelId}`);
}
