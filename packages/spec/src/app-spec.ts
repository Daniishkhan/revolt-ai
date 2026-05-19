import { z } from "zod";

const IdentifierSchema = z
  .string()
  .min(1)
  .regex(/^[a-z][a-z0-9_]*$/, "Use lowercase snake_case identifiers.");

export const FieldTypeSchema = z.enum([
  "string",
  "number",
  "currency",
  "date",
  "boolean",
  "url",
  "email",
  "enum"
]);

export const EntityFieldSchema = z
  .object({
    name: IdentifierSchema,
    label: z.string().min(1),
    type: FieldTypeSchema,
    required: z.boolean().default(false),
    sourceColumn: z.string().min(1).optional(),
    enumValues: z.array(z.string().min(1)).optional(),
    pii: z.boolean().default(false)
  })
  .strict();

export const EntitySpecSchema = z
  .object({
    name: IdentifierSchema,
    label: z.string().min(1),
    description: z.string().min(1).optional(),
    fields: z.array(EntityFieldSchema).min(1),
    primaryField: IdentifierSchema
  })
  .strict();

export const ViewSpecSchema = z
  .object({
    id: IdentifierSchema,
    label: z.string().min(1),
    entity: IdentifierSchema,
    type: z.enum(["table", "form", "detail"]),
    visibleFields: z.array(IdentifierSchema).min(1)
  })
  .strict();

export const RoleSpecSchema = z
  .object({
    id: IdentifierSchema,
    label: z.string().min(1),
    description: z.string().min(1).optional(),
    permissions: z
      .array(
        z
          .object({
            entity: IdentifierSchema,
            create: z.boolean().default(false),
            read: z.boolean().default(true),
            update: z.boolean().default(false),
            delete: z.boolean().default(false),
            visibleFields: z.array(IdentifierSchema).optional()
          })
          .strict()
      )
      .default([]),
    allowedActions: z
      .array(
        z
          .object({
            workflowId: IdentifierSchema,
            actions: z.array(IdentifierSchema).min(1)
          })
          .strict()
      )
      .default([])
  })
  .strict();

export const WorkflowStateSchema = z
  .object({
    id: IdentifierSchema,
    label: z.string().min(1),
    terminal: z.boolean().default(false)
  })
  .strict();

export const WorkflowTransitionSchema = z
  .object({
    id: IdentifierSchema,
    label: z.string().min(1),
    action: IdentifierSchema,
    from: IdentifierSchema,
    to: IdentifierSchema,
    actorRole: IdentifierSchema,
    guard: z.string().min(1).optional(),
    connectorIds: z.array(IdentifierSchema).default([])
  })
  .strict();

export const WorkflowSpecSchema = z
  .object({
    id: IdentifierSchema,
    label: z.string().min(1),
    entity: IdentifierSchema,
    initialState: IdentifierSchema,
    states: z.array(WorkflowStateSchema).min(1),
    transitions: z.array(WorkflowTransitionSchema).min(1)
  })
  .strict();

export const ConnectorSpecSchema = z
  .object({
    id: IdentifierSchema,
    type: z.enum(["slack_mock", "gmail_mock"]),
    label: z.string().min(1),
    triggerTransitionIds: z.array(IdentifierSchema).min(1),
    payloadTemplate: z.record(z.string(), z.unknown()).default({})
  })
  .strict();

export const QualityReportSchema = z
  .object({
    status: z.enum(["pass", "needs_review", "fail"]),
    score: z.number().min(0).max(1),
    warnings: z.array(z.string()).default([]),
    unresolvedQuestions: z.array(z.string()).default([])
  })
  .strict();

export const AppSpecSchema = z
  .object({
    id: IdentifierSchema,
    name: z.string().min(1),
    version: z.number().int().positive(),
    sourceDatasetId: IdentifierSchema,
    entities: z.array(EntitySpecSchema).min(1),
    views: z.array(ViewSpecSchema).min(1),
    roles: z.array(RoleSpecSchema).min(1),
    workflows: z.array(WorkflowSpecSchema).min(1),
    connectors: z.array(ConnectorSpecSchema).default([]),
    qualityReport: QualityReportSchema
  })
  .strict()
  .superRefine((spec, ctx) => {
    const entityNames = new Set(spec.entities.map((entity) => entity.name));
    const roleIds = new Set(spec.roles.map((role) => role.id));
    const connectorIds = new Set(spec.connectors.map((connector) => connector.id));

    for (const entity of spec.entities) {
      const fieldNames = new Set(entity.fields.map((field) => field.name));

      if (!fieldNames.has(entity.primaryField)) {
        ctx.addIssue({
          code: "custom",
          message: `Entity ${entity.name} primaryField ${entity.primaryField} is not a field.`,
          path: ["entities", entity.name, "primaryField"]
        });
      }
    }

    for (const view of spec.views) {
      const entity = spec.entities.find((candidate) => candidate.name === view.entity);
      const fieldNames = new Set(entity?.fields.map((field) => field.name) ?? []);

      if (!entityNames.has(view.entity)) {
        ctx.addIssue({
          code: "custom",
          message: `View ${view.id} references unknown entity ${view.entity}.`,
          path: ["views", view.id, "entity"]
        });
      }

      for (const field of view.visibleFields) {
        if (!fieldNames.has(field)) {
          ctx.addIssue({
            code: "custom",
            message: `View ${view.id} references unknown field ${field}.`,
            path: ["views", view.id, "visibleFields"]
          });
        }
      }
    }

    for (const workflow of spec.workflows) {
      const stateIds = new Set(workflow.states.map((state) => state.id));
      const transitionIds = new Set(workflow.transitions.map((transition) => transition.id));

      if (!entityNames.has(workflow.entity)) {
        ctx.addIssue({
          code: "custom",
          message: `Workflow ${workflow.id} references unknown entity ${workflow.entity}.`,
          path: ["workflows", workflow.id, "entity"]
        });
      }

      if (!stateIds.has(workflow.initialState)) {
        ctx.addIssue({
          code: "custom",
          message: `Workflow ${workflow.id} initialState ${workflow.initialState} is not a state.`,
          path: ["workflows", workflow.id, "initialState"]
        });
      }

      for (const transition of workflow.transitions) {
        if (!stateIds.has(transition.from) || !stateIds.has(transition.to)) {
          ctx.addIssue({
            code: "custom",
            message: `Transition ${transition.id} references an unknown state.`,
            path: ["workflows", workflow.id, "transitions", transition.id]
          });
        }

        if (!roleIds.has(transition.actorRole)) {
          ctx.addIssue({
            code: "custom",
            message: `Transition ${transition.id} references unknown role ${transition.actorRole}.`,
            path: ["workflows", workflow.id, "transitions", transition.id, "actorRole"]
          });
        }

        for (const connectorId of transition.connectorIds) {
          if (!connectorIds.has(connectorId)) {
            ctx.addIssue({
              code: "custom",
              message: `Transition ${transition.id} references unknown connector ${connectorId}.`,
              path: ["workflows", workflow.id, "transitions", transition.id, "connectorIds"]
            });
          }
        }
      }

      for (const connector of spec.connectors) {
        for (const transitionId of connector.triggerTransitionIds) {
          if (!transitionIds.has(transitionId)) {
            ctx.addIssue({
              code: "custom",
              message: `Connector ${connector.id} references unknown transition ${transitionId}.`,
              path: ["connectors", connector.id, "triggerTransitionIds"]
            });
          }
        }
      }
    }
  });

export type FieldType = z.infer<typeof FieldTypeSchema>;
export type EntityField = z.infer<typeof EntityFieldSchema>;
export type EntitySpec = z.infer<typeof EntitySpecSchema>;
export type ViewSpec = z.infer<typeof ViewSpecSchema>;
export type RoleSpec = z.infer<typeof RoleSpecSchema>;
export type WorkflowState = z.infer<typeof WorkflowStateSchema>;
export type WorkflowTransition = z.infer<typeof WorkflowTransitionSchema>;
export type WorkflowSpec = z.infer<typeof WorkflowSpecSchema>;
export type ConnectorSpec = z.infer<typeof ConnectorSpecSchema>;
export type QualityReport = z.infer<typeof QualityReportSchema>;
export type AppSpec = z.infer<typeof AppSpecSchema>;
export type AppSpecInput = z.input<typeof AppSpecSchema>;

export function parseAppSpec(input: unknown): AppSpec {
  return AppSpecSchema.parse(input);
}

export function validateAppSpec(input: unknown) {
  return AppSpecSchema.safeParse(input);
}
