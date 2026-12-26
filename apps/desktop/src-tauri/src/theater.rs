// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Capybara_sea

//! The Imaginarium Theater's season state in the exports an account still
//! keeps. The game tells the running season only, so the Challenges page
//! finds the past ones in the older exports.

use std::time::Instant;

use serde::{Deserialize, Serialize};
use tauri::State;

use crate::snapshots::{SnapshotError, Storage};

/// One kept export's `gi_endgame.theater`, as it is.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TheaterRow {
    taken_at: i64,
    theater: serde_json::Value,
}

/// Only the theater's state is read; serde skips the rest of the export.
#[derive(Deserialize)]
struct Extras {
    gi_endgame: Option<Endgame>,
}

#[derive(Deserialize)]
struct Endgame {
    theater: Option<serde_json::Value>,
}

/// `None` when the export does not parse or has no theater state.
fn theater_of(raw: &[u8]) -> Option<serde_json::Value> {
    let extras: Extras = serde_json::from_slice(raw).ok()?;
    extras
        .gi_endgame?
        .theater
        .filter(serde_json::Value::is_object)
}

/// The theater's state in the kept exports of the snapshots `ids` (the account's), oldest first.
/// Exports that do not parse, or have none, are left out. Parsed here, as the material history
/// is: the page would otherwise load every export whole.
#[tauri::command]
pub async fn theater_history(
    storage: State<'_, Storage>,
    ids: Vec<i64>,
) -> Result<Vec<TheaterRow>, SnapshotError> {
    // Read under the lock, parsed outside it: auto sync writes meanwhile.
    let kept = storage.with_db(|db| db.kept_exports(&ids))?;
    tauri::async_runtime::spawn_blocking(move || {
        let started = Instant::now();
        let exports = kept.len();
        let history: Vec<TheaterRow> = kept
            .iter()
            .filter_map(|export| {
                Some(TheaterRow {
                    taken_at: export.taken_at,
                    theater: theater_of(&export.inflate().ok()?)?,
                })
            })
            .collect();
        tracing::info!(
            exports,
            read = history.len(),
            ms = started.elapsed().as_millis(),
            "theater history read"
        );
        history
    })
    .await
    .map_err(|err| SnapshotError::Storage(err.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_the_theater_state_and_nothing_else() {
        let raw = br#"{"format":"FAKE","characters":[],"gi_endgame":{
            "theater":{"season":9001,"acts":8,"stars":7,"maxStars":8},
            "stygian":{"records":[]}
        }}"#;
        let found = theater_of(raw).expect("has a theater state");
        assert_eq!(found["season"], 9001);
        assert_eq!(found["stars"], 7);
        assert_eq!(found.as_object().map(serde_json::Map::len), Some(4));
    }

    #[test]
    fn an_export_without_a_theater_state_has_none() {
        assert!(theater_of(br#"{"characters":[]}"#).is_none());
        assert!(theater_of(br#"{"gi_endgame":{"stygian":{"records":[]}}}"#).is_none());
        assert!(theater_of(br#"{"gi_endgame":{"theater":7}}"#).is_none());
        assert!(theater_of(b"not json").is_none());
    }
}
