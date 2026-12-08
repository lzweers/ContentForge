import {readSections,type SavedSection} from '../../../packages/document/src/section-library.ts';
import {ProjectError,validateProject,type Project} from './project-model.ts';
// A small injectable SQL boundary keeps the application model independent from pg.
export type Query = (sql:string,params?:unknown[])=>Promise<{rows:Record<string,unknown>[]}>;
export const migration=`CREATE TABLE IF NOT EXISTS cf_projects (
 id uuid PRIMARY KEY, name text NOT NULL, revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0),
 pages jsonb NOT NULL CHECK (jsonb_typeof(pages) = 'array'), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE cf_projects ADD COLUMN IF NOT EXISTS workspace text NOT NULL DEFAULT 'personal';
CREATE INDEX IF NOT EXISTS cf_projects_workspace ON cf_projects(workspace,updated_at);
CREATE TABLE IF NOT EXISTS cf_section_libraries (
 project_id uuid PRIMARY KEY REFERENCES cf_projects(id) ON DELETE CASCADE,
 revision integer NOT NULL CHECK (revision >= 1), items jsonb NOT NULL CHECK (jsonb_typeof(items)='array')
);`;
export class ProjectStore {
 private query:Query;
 private readonly workspace:string;
 constructor(query:Query,workspace='personal'){if(!/^[a-z][a-z0-9-]{0,31}$/.test(workspace))throw new ProjectError('Ungültiger Workspace.');this.query=query;this.workspace=workspace;}
 async migrate(){await this.query(migration);}
 async list(){const r=await this.query('SELECT id, name, revision, jsonb_array_length(pages) AS count FROM cf_projects WHERE workspace=$1 ORDER BY updated_at DESC',[this.workspace]);return r.rows;}
 async get(id:string){const r=await this.query('SELECT id,name,revision,pages FROM cf_projects WHERE id=$1 AND workspace=$2',[id,this.workspace]);if(!r.rows[0])throw new ProjectError('Projekt nicht gefunden.',404);return validateProject(r.rows[0]);}
 async create(input:Project){const p=validateProject(input);if(p.revision!==0)throw new ProjectError('Neue Projekte beginnen bei Revision 0.');const r=await this.query('INSERT INTO cf_projects(id,name,pages,workspace) VALUES($1,$2,$3::jsonb,$4) ON CONFLICT DO NOTHING RETURNING id,name,revision,pages',[p.id,p.name,JSON.stringify(p.pages),this.workspace]);if(!r.rows[0])throw new ProjectError('Projekt-ID bereits vergeben.',409);return validateProject(r.rows[0]);}
 async save(input:Project){const p=validateProject(input);const r=await this.query('UPDATE cf_projects SET name=$2,pages=$3::jsonb,revision=revision+1,updated_at=now() WHERE id=$1 AND revision=$4 AND workspace=$5 RETURNING id,name,revision,pages',[p.id,p.name,JSON.stringify(p.pages),p.revision,this.workspace]);if(!r.rows[0])throw new ProjectError('Speicherkonflikt: Projekt wurde geändert. Entwurf als JSON sichern und Projekt neu laden.',409);return validateProject(r.rows[0]);}
 async sections(id:string):Promise<{revision:number;items:SavedSection[]}>{await this.get(id);const r=await this.query('SELECT revision,items FROM cf_section_libraries WHERE project_id=$1 AND EXISTS (SELECT 1 FROM cf_projects WHERE id=$1 AND workspace=$2)',[id,this.workspace]);return r.rows[0]?{revision:Number(r.rows[0].revision),items:readSections(JSON.stringify(r.rows[0].items))}:{revision:0,items:[]};}
 async saveSections(id:string,input:unknown){if(!input||typeof input!=='object'||!('revision' in input)||!('items' in input)||!Array.isArray(input.items)||typeof input.revision!=='number'||!Number.isSafeInteger(input.revision)||input.revision<0)throw new ProjectError('Ungültige Vorlagenrevision.');let items:SavedSection[];try{items=readSections(JSON.stringify(input.items));}catch(e){throw new ProjectError(e instanceof Error?e.message:'Ungültige Vorlagen.');}await this.get(id);const r=input.revision===0?await this.query('INSERT INTO cf_section_libraries(project_id,revision,items) SELECT $1,1,$2::jsonb FROM cf_projects WHERE id=$1 AND workspace=$3 ON CONFLICT DO NOTHING RETURNING revision,items',[id,JSON.stringify(items),this.workspace]):await this.query('UPDATE cf_section_libraries SET items=$2::jsonb,revision=revision+1 WHERE project_id=$1 AND revision=$3 AND EXISTS (SELECT 1 FROM cf_projects WHERE id=$1 AND workspace=$4) RETURNING revision,items',[id,JSON.stringify(items),input.revision,this.workspace]);if(!r.rows[0])throw new ProjectError('Vorlagenkonflikt. Dialog schließen und erneut öffnen.',409);return {revision:Number(r.rows[0].revision),items:readSections(JSON.stringify(r.rows[0].items))};}
 async remove(id:string,revision:number){const r=await this.query('DELETE FROM cf_projects WHERE id=$1 AND revision=$2 AND workspace=$3 RETURNING id',[id,revision,this.workspace]);if(!r.rows[0])throw new ProjectError('Projekt wurde bereits geändert oder gelöscht. Bitte neu laden.',409);}

}
