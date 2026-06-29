from __future__ import annotations

import json
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable


TERMINAL_STATUSES = {"completed", "failed"}


class JobStore:
    def __init__(self, job_dir: Path):
        self.job_dir = job_dir
        self.job_dir.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()

    def create(self, payload: dict[str, Any]) -> dict[str, Any]:
        job_id = str(uuid.uuid4())
        now = _now()
        job = {
            "job_id": job_id,
            "status": "queued",
            "stage": "Queued",
            "progress": 5,
            "created_at": now,
            "updated_at": now,
            "started_at": None,
            "completed_at": None,
            "error": None,
            "result": None,
            "request": payload,
        }
        self.save(job)
        return job

    def get(self, job_id: str) -> dict[str, Any]:
        path = self._path(job_id)
        if not path.exists():
            raise FileNotFoundError("Training job was not found.")
        return json.loads(path.read_text(encoding="utf-8"))

    def list(self) -> list[dict[str, Any]]:
        jobs: list[dict[str, Any]] = []
        for path in self.job_dir.glob("*.json"):
            try:
                jobs.append(json.loads(path.read_text(encoding="utf-8")))
            except Exception:
                continue
        return sorted(jobs, key=lambda item: item.get("created_at") or "", reverse=True)

    def save(self, job: dict[str, Any]) -> None:
        with self._lock:
            job["updated_at"] = _now()
            self._path(job["job_id"]).write_text(json.dumps(job, indent=2), encoding="utf-8")

    def update(self, job_id: str, **updates: Any) -> dict[str, Any]:
        job = self.get(job_id)
        job.update(updates)
        self.save(job)
        return job

    def run_async(self, job_id: str, runner: Callable[[dict[str, Any], Callable[[str, int], None]], dict[str, Any]]) -> None:
        thread = threading.Thread(target=self._run, args=(job_id, runner), daemon=True)
        thread.start()

    def _run(self, job_id: str, runner: Callable[[dict[str, Any], Callable[[str, int], None]], dict[str, Any]]) -> None:
        self.update(job_id, status="running", stage="Starting", progress=10, started_at=_now())

        def progress(stage: str, percent: int) -> None:
            safe_percent = max(0, min(100, int(percent)))
            self.update(job_id, status="running", stage=stage, progress=safe_percent)

        try:
            job = self.get(job_id)
            result = runner(job, progress)
            self.update(
                job_id,
                status="completed",
                stage="Completed",
                progress=100,
                completed_at=_now(),
                result=result,
                error=None,
            )
        except Exception as exc:
            self.update(
                job_id,
                status="failed",
                stage="Failed",
                progress=100,
                completed_at=_now(),
                error=str(exc),
            )

    def _path(self, job_id: str) -> Path:
        return self.job_dir / f"{job_id}.json"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()
