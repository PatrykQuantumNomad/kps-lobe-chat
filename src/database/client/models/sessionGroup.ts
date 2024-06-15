import { BaseModel } from '@/database/client/core';
import { DB_SessionGroup, DB_SessionGroupSchema } from '@/database/client/schemas/sessionGroup';
import { SessionGroups } from '@/types/session';
import { nanoid } from '@/utils/uuid';

class _SessionGroupModel extends BaseModel {
  constructor() {
    super('sessionGroups', DB_SessionGroupSchema);
  }

  // **************** Query *************** //

  async query(): Promise<SessionGroups> {
    try {
      const allGroups = await this.table.toArray();

      // 自定义排序，先按 sort 存在与否分组，然后分别排序
      return allGroups.sort((a, b) => {
        // 如果两个项都有 sort，则按 sort 排序
        if (a.sort !== undefined && b.sort !== undefined) {
          // 如果sort 一样，按时间倒序排序
          if (a.sort === b.sort) return b.createdAt - a.createdAt;

          return a.sort - b.sort;
        }
        // 如果 a 有 sort 而 b 没有，则 a 排在前面
        if (a.sort !== undefined) {
          return -1;
        }
        // 如果 b 有 sort 而 a 没有，则 b 排在前面
        if (b.sort !== undefined) {
          return 1;
        }
        // 如果两个项都没有 sort，则按 createdAt 倒序排序
        return b.createdAt - a.createdAt;
      });
    } catch (error) {
      console.error('Error querying session groups:', error);
      throw error;
    }
  }

  async findById(id: string): Promise<DB_SessionGroup> {
    try {
      return await this.table.get(id);
    } catch (error) {
      console.error('Error finding session group by ID:', error);
      throw error;
    }
  }

  // **************** Create *************** //

  async create(name: string, sort?: number, id = nanoid()) {
    try {
      return await this._addWithSync({ name, sort }, id);
    } catch (error) {
      console.error('Error creating session group:', error);
      throw error;
    }
  }

  async batchCreate(groups: SessionGroups) {
    try {
      return await this._batchAdd(groups, { idGenerator: nanoid });
    } catch (error) {
      console.error('Error batch creating session groups:', error);
      throw error;
    }
  }

  // **************** Delete *************** //
  async delete(id: string, removeGroupItem: boolean = false) {
    try {
      const { SessionModel } = await import('./session');
      this.db.sessions.toCollection().modify(async (session) => {
        //  update all session associated with the sessionGroup to default
        if (session.group === id) {
          await SessionModel.update(session.id, { group: 'default' });
        }
      });

      if (!removeGroupItem) {
        return await this._deleteWithSync(id);
      } else {
        const sessionIds = await this.db.sessions.where('group').equals(id).primaryKeys();
        return await SessionModel.batchDelete(sessionIds);
      }
    } catch (error) {
      console.error('Error deleting session group:', error);
      throw error;
    }
  }

  async clear() {
    try {
      await this._clearWithSync();
    } catch (error) {
      console.error('Error clearing session groups:', error);
      throw error;
    }
  }

  // **************** Update *************** //

  async update(id: string, data: Partial<DB_SessionGroup>) {
    try {
      return await super._updateWithSync(id, data);
    } catch (error) {
      console.error('Error updating session group:', error);
      throw error;
    }
  }

  async updateOrder(sortMap: { id: string; sort: number }[]) {
    try {
      return await this.db.transaction('rw', this.table, async () => {
        for (const { id, sort } of sortMap) {
          await this.update(id, { sort });
        }
      });
    } catch (error) {
      console.error('Error updating session group order:', error);
      throw error;
    }
  }
}

export const SessionGroupModel = new _SessionGroupModel();
