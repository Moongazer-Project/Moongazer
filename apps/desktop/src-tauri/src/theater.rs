// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

//! The Imaginarium Theater's season state in an account's exports. The game
//! tells the running season only, so the Challenges page finds the past ones
//! in the older exports: those still kept, and what was kept of those that
//! are gone.

use std::time::Instant;

use account::theater::Sight;
use tauri::State;

use crate::snapshots::{SnapshotError, Storage};

/// What the exports of the account `uid` say of the theater: the seasons kept of the exports
/// that are gone and the state in the kept exports of the snapshots `ids` (the account's), as
/// one list by when each was read, the oldest first. Exports that do not parse, or have none,
/// are left out. Parsed here, as the material history is: the page would otherwise load every
/// export whole.
#[tauri::command]
pub async fn theater_history(
    storage: State<'_, Storage>,
    uid: Option<u64>,
    ids: Vec<i64>,
) -> Result<Vec<Sight>, SnapshotError> {
    // Read under the lock, parsed outside it: auto sync writes meanwhile.
    let (gone, kept) = storage.with_db(|db| {
        let gone = uid.map(|uid| db.kept_theater(uid)).transpose()?;
        Ok((gone.unwrap_or_default(), db.kept_exports(&ids)?))
    })?;
    tauri::async_runtime::spawn_blocking(move || {
        let started = Instant::now();
        let exports = kept.len();
        let seasons = gone.len();
        let mut history = gone;
        history.extend(kept.iter().filter_map(|export| {
            Some(Sight {
                taken_at: export.taken_at,
                theater: account::theater::state(&export.inflate().ok()?)?,
            })
        }));
        // Stable: at the same moment the kept export comes after, and stands.
        history.sort_by_key(|sight| sight.taken_at);
        tracing::info!(
            exports,
            seasons,
            read = history.len(),
            ms = started.elapsed().as_millis(),
            "theater history read"
        );
        history
    })
    .await
    .map_err(|err| SnapshotError::Storage(err.to_string()))
}
