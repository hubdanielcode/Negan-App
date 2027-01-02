"use client";

import { useEffect, useState } from "react";
import { createProjectAction } from "@/modules/execution/presentation/actions/create-project-action";
import { listProjectsAction } from "@/modules/execution/presentation/actions/list-projects-action";
import type { ProjectSummaryDTO } from "@/types/execution";

/* - Modal de Seleção de Projeto - */

interface ProjectModalProps {
  onSelectProject: (project: ProjectSummaryDTO) => void;
  onClose: () => void;
}

export function ProjectModal({ onSelectProject, onClose }: ProjectModalProps) {
  const [projects, setProjects] = useState<ProjectSummaryDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectPath, setProjectPath] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      const result = await listProjectsAction();

      if (!active) {
        return;
      }

      if (result.ok) {
        setProjects(result.value);
      } else {
        setErrorMessage(`${result.error.cause} ${result.error.action}`);
      }

      setIsLoading(false);
    }

    void loadProjects();

    return () => {
      active = false;
    };
  }, []);

  async function handleCreateProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    const result = await createProjectAction({
      name: projectName,
      path: projectPath,
    });

    setIsSaving(false);

    if (!result.ok) {
      setErrorMessage(`${result.error.cause} ${result.error.action}`);
      return;
    }

    onSelectProject(result.value);
    onClose();
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-card">
        <h3>Abrir projeto</h3>

        <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-secondary)" }}>
          Selecione um projeto salvo ou cadastre uma pasta local.
        </p>

        {errorMessage && (
          <div
            className="alert alert-error"
            role="alert"
          >
            <span>{errorMessage}</span>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {isLoading && (
            <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Carregando projetos...</span>
          )}

          {!isLoading && projects.length === 0 && (
            <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
              Nenhum projeto cadastrado ainda. Adicione um abaixo.
            </span>
          )}

          {projects.map((project) => (
            <button
              key={project.id}
              className="button"
              type="button"
              style={{ justifyContent: "space-between" }}
              onClick={() => {
                onSelectProject(project);
                onClose();
              }}
            >
              <span>{project.name}</span>
              <span
                className="mono"
                style={{ fontSize: 11, color: "var(--text-muted)" }}
              >
                {project.path ?? "Sem caminho neste PC"}
              </span>
            </button>
          ))}
        </div>

        <form
          onSubmit={handleCreateProject}
          style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}
        >
          <div className="field">
            <label htmlFor="project-name-input">Nome do projeto</label>
            <input
              id="project-name-input"
              className="input"
              type="text"
              placeholder="Ex.: negan-app"
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              disabled={isSaving}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="project-path-input">Pasta local no Windows</label>
            <input
              id="project-path-input"
              className="input mono"
              type="text"
              placeholder="Ex.: C:\Projetos\Negan"
              value={projectPath}
              onChange={(event) => setProjectPath(event.target.value)}
              disabled={isSaving}
              required
            />
          </div>

          <div className="modal-actions">
            <button
              className="button button-primary"
              type="submit"
              disabled={isSaving}
            >
              {isSaving ? "Salvando..." : "Salvar e abrir"}
            </button>

            <button
              className="button"
              type="button"
              onClick={onClose}
              disabled={isSaving}
            >
              Fechar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
