const { z } = require("zod");
const { ROOM_CONFIG, MODES, TASK_COLUMNS } = require("./constants");

const usernameSchema = z
  .string()
  .trim()
  .min(2)
  .max(ROOM_CONFIG.MAX_USERNAME_LENGTH)
  .regex(/^[a-zA-Z0-9 _-]+$/);

const roomIdSchema = z
  .string()
  .trim()
  .min(2)
  .max(ROOM_CONFIG.MAX_ROOM_ID_LENGTH)
  .regex(/^[a-zA-Z0-9_-]+$/);

const messageSchema = z
  .string()
  .trim()
  .min(1)
  .max(ROOM_CONFIG.MAX_MESSAGE_LENGTH);

const modeSchema = z.enum(Object.values(MODES));

const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .max(ROOM_CONFIG.MAX_TASK_TITLE_LENGTH),

  description: z
    .string()
    .trim()
    .max(ROOM_CONFIG.MAX_TASK_DESCRIPTION_LENGTH)
    .optional()
    .default(""),

  column: z.enum(Object.values(TASK_COLUMNS)).default(TASK_COLUMNS.TODO),
});

const fileNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(ROOM_CONFIG.MAX_FILE_NAME_LENGTH)
  .regex(/^[^\\/:*?"<>|]+$/);

const fileContentSchema = z
  .string()
  .max(ROOM_CONFIG.MAX_FILE_CONTENT_LENGTH);

const joinRoomSchema = z.object({
  username: usernameSchema,
  roomId: roomIdSchema,
});

const sendMessageSchema = z.object({
  roomId: roomIdSchema,
  content: messageSchema,
});

const createTaskSchema = z.object({
  roomId: roomIdSchema,
  task: taskSchema,
});

const updateTaskSchema = z.object({
  roomId: roomIdSchema,
  taskId: z.string().min(1),
  updates: z.object({
    title: z.string().trim().min(1).max(ROOM_CONFIG.MAX_TASK_TITLE_LENGTH).optional(),
    description: z.string().max(ROOM_CONFIG.MAX_TASK_DESCRIPTION_LENGTH).optional(),
    column: z.enum(Object.values(TASK_COLUMNS)).optional(),
  }),
});

const fileSchema = z.object({
  roomId: roomIdSchema,
  name: fileNameSchema,
  content: fileContentSchema.optional().default(""),
  language: z.string().max(30).optional().default("plaintext"),
});

const updateFileSchema = z.object({
  roomId: roomIdSchema,
  fileId: z.string().min(1),
  content: fileContentSchema,
});

module.exports = {
  usernameSchema,
  roomIdSchema,
  messageSchema,
  modeSchema,
  joinRoomSchema,
  sendMessageSchema,
  createTaskSchema,
  updateTaskSchema,
  fileSchema,
  updateFileSchema,
};