import { DeepPartial } from 'utility-types';

import { BaseModel } from '@/database/client/core';
import { LobeAgentConfig } from '@/types/agent';
import { uuid } from '@/utils/uuid';

import { DB_Settings, DB_User, DB_UserSchema } from '../schemas/user';

class _UserModel extends BaseModel {
  constructor() {
    super('users', DB_UserSchema);
  }
  // **************** Query *************** //

  getUser = async (): Promise<DB_User & { id: number }> => {
    try {
      const noUser = !(await this.table.count());

      if (noUser) await this.table.put({ uuid: uuid() });

      const list = (await this.table.toArray()) as (DB_User & { id: number })[];

      return list[0];
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  };

  getAgentConfig = async () => {
    try {
      const user = await this.getUser();
      return user.settings?.defaultAgent?.config as LobeAgentConfig;
    } catch (error) {
      console.error('Error getting agent config:', error);
      throw error;
    }
  };
  // **************** Create *************** //

  create = async (user: DB_User) => {
    try {
      return await this.table.put(user);
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  };

  // **************** Delete *************** //

  clear = async () => {
    try {
      return await this.table.clear();
    } catch (error) {
      console.error('Error clearing user table:', error);
      throw error;
    }
  };

  // **************** Update *************** //

  async updateSettings(settings: DeepPartial<DB_Settings>) {
    try {
      const user = await this.getUser();
      return await this.update(user.id, { settings: settings as any });
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  }

  async resetSettings() {
    try {
      const user = await this.getUser();
      return await this.update(user.id, { avatar: undefined, settings: undefined });
    } catch (error) {
      console.error('Error resetting settings:', error);
      throw error;
    }
  }

  async updateAvatar(avatar: string) {
    try {
      const user = await this.getUser();
      return await this.update(user.id, { avatar });
    } catch (error) {
      console.error('Error updating avatar:', error);
      throw error;
    }

  }

  // **************** Helper *************** //

  private update = async (id: number, value: DeepPartial<DB_User>) => {
    try {
      return await this.table.update(id, value);
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };
}

export const UserModel = new _UserModel();
