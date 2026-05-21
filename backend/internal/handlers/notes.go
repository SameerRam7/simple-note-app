package handlers

import (
	"database/sql"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"notesapp/backend/internal/database"
	"notesapp/backend/internal/models"

	"github.com/gorilla/mux"
)

// writeJSON writes a JSON response with the given status code.
func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(v); err != nil {
		log.Printf("writeJSON encode error: %v", err)
	}
}

// writeError writes a JSON error response.
func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

// GetAllNotes handles GET /api/notes
func GetAllNotes(w http.ResponseWriter, r *http.Request) {
	rows, err := database.DB.QueryContext(r.Context(),
		`SELECT id, title, content, created_at, updated_at
		 FROM notes
		 ORDER BY updated_at DESC`)
	if err != nil {
		log.Printf("GetAllNotes query error: %v", err)
		writeError(w, http.StatusInternalServerError, "Failed to fetch notes")
		return
	}
	defer rows.Close()

	notes := make([]models.Note, 0)
	for rows.Next() {
		var n models.Note
		if err := rows.Scan(&n.ID, &n.Title, &n.Content, &n.CreatedAt, &n.UpdatedAt); err != nil {
			log.Printf("GetAllNotes scan error: %v", err)
			writeError(w, http.StatusInternalServerError, "Failed to read notes")
			return
		}
		notes = append(notes, n)
	}
	if err := rows.Err(); err != nil {
		log.Printf("GetAllNotes rows error: %v", err)
		writeError(w, http.StatusInternalServerError, "Failed to read notes")
		return
	}

	writeJSON(w, http.StatusOK, notes)
}

// GetNoteByID handles GET /api/notes/{id}
func GetNoteByID(w http.ResponseWriter, r *http.Request) {
	id, err := parseID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Invalid note ID")
		return
	}

	var n models.Note
	err = database.DB.QueryRowContext(r.Context(),
		`SELECT id, title, content, created_at, updated_at FROM notes WHERE id = $1`, id,
	).Scan(&n.ID, &n.Title, &n.Content, &n.CreatedAt, &n.UpdatedAt)

	if errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "Note not found")
		return
	}
	if err != nil {
		log.Printf("GetNoteByID error: %v", err)
		writeError(w, http.StatusInternalServerError, "Failed to fetch note")
		return
	}

	writeJSON(w, http.StatusOK, n)
}

// CreateNote handles POST /api/notes
func CreateNote(w http.ResponseWriter, r *http.Request) {
	var req models.CreateNoteRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	req.Title = strings.TrimSpace(req.Title)
	if req.Title == "" {
		writeError(w, http.StatusBadRequest, "Title is required")
		return
	}

	var n models.Note
	err := database.DB.QueryRowContext(r.Context(),
		`INSERT INTO notes (title, content, created_at, updated_at)
		 VALUES ($1, $2, $3, $3)
		 RETURNING id, title, content, created_at, updated_at`,
		req.Title, req.Content, time.Now(),
	).Scan(&n.ID, &n.Title, &n.Content, &n.CreatedAt, &n.UpdatedAt)

	if err != nil {
		log.Printf("CreateNote error: %v", err)
		writeError(w, http.StatusInternalServerError, "Failed to create note")
		return
	}

	writeJSON(w, http.StatusCreated, n)
}

// UpdateNote handles PUT /api/notes/{id}
func UpdateNote(w http.ResponseWriter, r *http.Request) {
	id, err := parseID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Invalid note ID")
		return
	}

	var req models.UpdateNoteRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	req.Title = strings.TrimSpace(req.Title)
	if req.Title == "" {
		writeError(w, http.StatusBadRequest, "Title is required")
		return
	}

	var n models.Note
	err = database.DB.QueryRowContext(r.Context(),
		`UPDATE notes
		 SET title = $1, content = $2, updated_at = $3
		 WHERE id = $4
		 RETURNING id, title, content, created_at, updated_at`,
		req.Title, req.Content, time.Now(), id,
	).Scan(&n.ID, &n.Title, &n.Content, &n.CreatedAt, &n.UpdatedAt)

	if errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "Note not found")
		return
	}
	if err != nil {
		log.Printf("UpdateNote error: %v", err)
		writeError(w, http.StatusInternalServerError, "Failed to update note")
		return
	}

	writeJSON(w, http.StatusOK, n)
}

// DeleteNote handles DELETE /api/notes/{id}
func DeleteNote(w http.ResponseWriter, r *http.Request) {
	id, err := parseID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Invalid note ID")
		return
	}

	result, err := database.DB.ExecContext(r.Context(),
		`DELETE FROM notes WHERE id = $1`, id)
	if err != nil {
		log.Printf("DeleteNote error: %v", err)
		writeError(w, http.StatusInternalServerError, "Failed to delete note")
		return
	}

	rows, _ := result.RowsAffected()
	if rows == 0 {
		writeError(w, http.StatusNotFound, "Note not found")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// parseID extracts and validates the {id} path variable.
func parseID(r *http.Request) (int64, error) {
	vars := mux.Vars(r)
	return strconv.ParseInt(vars["id"], 10, 64)
}
