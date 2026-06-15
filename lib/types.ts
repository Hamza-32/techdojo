export const OBJECT_KINDS = ["cube", "sphere", "cylinder", "custom"] as const;

export type SceneObjectKind = (typeof OBJECT_KINDS)[number];
export type Vector3 = [number, number, number];

export type SceneObject = {
  id: string;
  kind: SceneObjectKind;
  position: Vector3;
  rotation: Vector3;
  scale: number;
  color: string;
};

export type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
};

export type PublicUser = {
  id: string;
  email: string;
};

export type DataStore = {
  createUser(email: string, passwordHash: string): Promise<UserRecord>;
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  saveScene(userId: string, objects: SceneObject[]): Promise<void>;
  getScene(userId: string): Promise<SceneObject[]>;
};

export function toPublicUser(user: UserRecord): PublicUser {
  return { id: user.id, email: user.email };
}
