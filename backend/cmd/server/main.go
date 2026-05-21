package main

import (
	"log"
	"net/http"
	"os"

	"notesapp/backend/internal/database"
	"notesapp/backend/internal/handlers"

	"github.com/gorilla/mux"
	"github.com/joho/godotenv"
	"github.com/rs/cors"
)

func main() {
	// Load .env file if it exists (optional)
	_ = godotenv.Load()

	// Connect to the database
	if err := database.Connect(); err != nil {
		log.Fatalf("❌ Database connection failed: %v", err)
	}
	defer database.Close()

	// Set up router
	r := mux.NewRouter()

	// API routes
	api := r.PathPrefix("/api").Subrouter()
	api.HandleFunc("/notes", handlers.GetAllNotes).Methods(http.MethodGet)
	api.HandleFunc("/notes/{id:[0-9]+}", handlers.GetNoteByID).Methods(http.MethodGet)
	api.HandleFunc("/notes", handlers.CreateNote).Methods(http.MethodPost)
	api.HandleFunc("/notes/{id:[0-9]+}", handlers.UpdateNote).Methods(http.MethodPut)
	api.HandleFunc("/notes/{id:[0-9]+}", handlers.DeleteNote).Methods(http.MethodDelete)

	// CORS — allow the Vite dev server origin
	c := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "http://localhost:3000"},
		AllowedMethods:   []string{http.MethodGet, http.MethodPost, http.MethodPut, http.MethodDelete, http.MethodOptions},
		AllowedHeaders:   []string{"Content-Type", "Authorization"},
		AllowCredentials: false,
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("🚀 Notes API server listening on http://localhost:%s", port)
	if err := http.ListenAndServe(":"+port, c.Handler(r)); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
