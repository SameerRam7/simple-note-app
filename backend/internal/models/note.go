package models

import "time"

// Note represents a single note record in the database.
type Note struct {
	ID        int64     `json:"id"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// CreateNoteRequest is the payload for creating a new note.
type CreateNoteRequest struct {
	Title   string `json:"title"`
	Content string `json:"content"`
}

// UpdateNoteRequest is the payload for updating an existing note.
type UpdateNoteRequest struct {
	Title   string `json:"title"`
	Content string `json:"content"`
}
