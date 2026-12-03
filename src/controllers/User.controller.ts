import {
  UserModel,
  type ActionResult,
  type UpdateUserInput,
  type User,
} from '@/models';

export const UserController = {
  async listAllUsers(): Promise<ActionResult<User[]>> {
    try {
      const users = await UserModel.findAll();
      return { success: true, data: users };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users',
      };
    }
  },

  async updateUser(id: string, data: UpdateUserInput): Promise<ActionResult> {
    try {
      await UserModel.update(id, data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update user',
      };
    }
  },

  async deleteUser(id: string): Promise<ActionResult> {
    try {
      await UserModel.remove(id);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete user',
      };
    }
  },
};
