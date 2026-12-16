import 'server-only'
import { getRequestContext as workspaceContext } from '../../migration/workspace/request-context'
import { projectPage as workspaceModel } from '../../migration/workspace/model.mjs'
import WorkspaceExperience from '../../migration/workspace/experience'
import { getRequestContext as referenceContext } from '../../migration/reference/request-context'
import { projectPage as referenceModel } from '../../migration/reference/model.mjs'
import ReferenceExperience from '../../migration/reference/experience'
import { getRequestContext as starterContext } from '../../migration/starter/request-context'
import { projectPage as starterModel } from '../../migration/starter/model.mjs'
import StarterExperience from '../../migration/starter/experience'

export const implementations={
 workspace:{getRequestContext:workspaceContext,projectPage:workspaceModel,Experience:WorkspaceExperience},
 reference:{getRequestContext:referenceContext,projectPage:referenceModel,Experience:ReferenceExperience},
 starter:{getRequestContext:starterContext,projectPage:starterModel,Experience:StarterExperience}
}
