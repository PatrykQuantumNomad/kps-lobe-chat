import { BaseModel } from '@/database/client/core';
import { DBModel } from '@/database/client/core/types/db';
import { MessageModel } from '@/database/client/models/message';
import { DB_Topic, DB_TopicSchema } from '@/database/client/schemas/topic';
import { ChatTopic } from '@/types/topic';
import { nanoid } from '@/utils/uuid';

export interface CreateTopicParams {
  favorite?: boolean;
  messages?: string[];
  sessionId: string;
  title: string;
}

export interface QueryTopicParams {
  current?: number;
  pageSize?: number;
  sessionId: string;
}

class _TopicModel extends BaseModel {
  constructor() {
    super('topics', DB_TopicSchema);
  }

  // **************** Query *************** //

  async query({ pageSize = 9999, current = 0, sessionId }: QueryTopicParams): Promise<ChatTopic[]> {
    try {
      const offset = current * pageSize;

      // get all topics
      const allTopics = await this.table.where('sessionId').equals(sessionId).toArray();

      // 将所有主题按星标消息优先，时间倒序进行排序
      const sortedTopics = allTopics.sort((a, b) => {
        if (a.favorite && !b.favorite) return -1; // a是星标，b不是，a排前面
        if (!a.favorite && b.favorite) return 1; // b是星标，a不是，b排前面

        // 如果星标状态相同，则按时间倒序排序
        return b.createdAt - a.createdAt;
      });

      // handle pageSize
      const pagedTopics = sortedTopics.slice(offset, offset + pageSize);

      return pagedTopics.map((i) => this.mapToChatTopic(i));
    } catch (error) {
      console.error('Error querying topics:', error);
      throw error;
    }
  }

  async queryAll() {
    try {
      return await this.table.orderBy('updatedAt').toArray();
    } catch (error) {
      console.error('Error querying all topics:', error);
      throw error;
    }
  }

  /**
   * Query topics by keyword in title, message content, or translated content
   * @param keyword The keyword to search for
   * @param sessionId The currently activated session id.
   */
  async queryByKeyword(keyword: string, sessionId?: string): Promise<ChatTopic[]> {
    if (!keyword) return [];

    console.time('queryTopicsByKeyword');
    const keywordLowerCase = keyword.toLowerCase();

    try {
      // Find topics with matching title
      const queryTable = sessionId ? this.table.where('sessionId').equals(sessionId) : this.table;
      const matchingTopicsPromise = queryTable
        .filter((topic) => topic.title.toLowerCase().includes(keywordLowerCase))
        .toArray();

      // Find messages with matching content or translate.content
      const queryMessages = sessionId
        ? this.db.messages.where('sessionId').equals(sessionId)
        : this.db.messages;
      const matchingMessagesPromise = queryMessages
        .filter((message) => {
          if (message.content.toLowerCase().includes(keywordLowerCase)) return true;

          if (message.translate && message.translate.content) {
            return message.translate.content.toLowerCase().includes(keywordLowerCase);
          }

          return false;
        })
        .toArray();

      // Resolve both promises
      const [matchingTopics, matchingMessages] = await Promise.all([
        matchingTopicsPromise,
        matchingMessagesPromise,
      ]);

      // Extract topic IDs from messages
      const topicIdsFromMessages = matchingMessages.map((message) => message.topicId);

      // Combine topic IDs from both sources
      const combinedTopicIds = new Set([
        ...topicIdsFromMessages,
        ...matchingTopics.map((topic) => topic.id),
      ]);

      // Retrieve unique topics by IDs
      const uniqueTopics = await this.table
        .where('id')
        .anyOf([...combinedTopicIds])
        .toArray();

      console.timeEnd('queryTopicsByKeyword');
      return uniqueTopics.map((i) => ({ ...i, favorite: !!i.favorite }));
    } catch (error) {
      console.error('Error querying topics by keyword:', error);
      console.timeEnd('queryTopicsByKeyword');
      throw error;
    }
  }

  async findBySessionId(sessionId: string) {
    try {
      return await this.table.where({ sessionId }).toArray();
    } catch (error) {
      console.error('Error finding topics by session ID:', error);
      throw error;
    }
  }

  async findById(id: string): Promise<DBModel<DB_Topic>> {
    try {
      return await this.table.get(id);
    } catch (error) {
      console.error('Error finding topic by ID:', error);
      throw error;
    }
  }

  async count() {
    try {
      return await this.table.count();
    } catch (error) {
      console.error('Error counting topics:', error);
      throw error;
    }
  }

  // **************** Create *************** //

  async create({ title, favorite, sessionId, messages }: CreateTopicParams, id = nanoid()) {
    try {
      const topic = await this._addWithSync(
        { favorite: favorite ? 1 : 0, sessionId, title },
        id,
      );

      // add topicId to these messages
      if (messages) {
        await MessageModel.batchUpdate(messages, { topicId: topic.id });
      }

      return topic;
    } catch (error) {
      console.error('Error creating topic:', error);
      throw error;
    }
  }

  async batchCreate(topics: CreateTopicParams[]) {
    try {
      return await this._batchAdd(topics.map((t) => ({ ...t, favorite: t.favorite ? 1 : 0 })));
    } catch (error) {
      console.error('Error batch creating topics:', error);
      throw error;
    }
  }

  async duplicateTopic(topicId: string, newTitle?: string) {
    try {
      return await this.db.transaction('rw', [this.db.topics, this.db.messages], async () => {
        const topic = await this.findById(topicId);

        if (!topic) {
          throw new Error(`Topic with id ${topicId} not found`);
        }

        const originalMessages = await MessageModel.queryByTopicId(topicId);

        const duplicateMessages = await MessageModel.duplicateMessages(originalMessages);

        const { id } = await this.create({
          ...this.mapToChatTopic(topic),
          messages: duplicateMessages.map((m) => m.id),
          sessionId: topic.sessionId!,
          title: newTitle || topic.title,
        });

        return id;
      });
    } catch (error) {
      console.error('Error duplicating topic:', error);
      throw error;
    }
  }

  // **************** Delete *************** //

  /**
   * Deletes a topic and all messages associated with it.
   */
  async delete(id: string) {
    try {
      return await this.db.transaction('rw', [this.table, this.db.messages], async () => {
        await MessageModel.batchDeleteByTopicId(id);

        await this._deleteWithSync(id);
      });
    } catch (error) {
      console.error('Error deleting topic:', error);
      throw error;
    }
  }

  /**
   * Deletes multiple topic based on the sessionId.
   *
   * @param {string} sessionId - The identifier of the assistant associated with the messages.
   * @returns {Promise<void>}
   */
  async batchDeleteBySessionId(sessionId: string): Promise<void> {
    try {
      const query = this.table.where('sessionId').equals(sessionId);
      const topicIds = await query.primaryKeys();
      return await this._bulkDeleteWithSync(topicIds);
    } catch (error) {
      console.error('Error batch deleting topics by session ID:', error);
      throw error;
    }
  }
  /**
   * Deletes multiple topics and all messages associated with them in a transaction.
   */
  async batchDelete(topicIds: string[]) {
    try {
      return await this.db.transaction('rw', [this.table, this.db.messages], async () => {
        for (const topicId of topicIds) {
          await this.delete(topicId);
        }
      });
    } catch (error) {
      console.error('Error batch deleting topics:', error);
      throw error;
    }
  }

  async clearTable() {
    try {
      return await this._clearWithSync();
    } catch (error) {
      console.error('Error clearing topics:', error);
      throw error;
    }
  }

  // **************** Update *************** //
  async update(id: string, data: Partial<DB_Topic>) {
    try {
      return await super._updateWithSync(id, data);
    } catch (error) {
      console.error('Error updating topic:', error);
      throw error;
    }
  }

  async toggleFavorite(id: string, newState?: boolean) {
    try {
      const topic = await this.findById(id);
      if (!topic) {
        throw new Error(`Topic with id ${id} not found`);
      }

      const nextState = typeof newState !== 'undefined' ? newState : !topic.favorite;

      await this.update(id, { favorite: nextState ? 1 : 0 });

      return nextState;
    } catch (error) {
      console.error('Error toggling favorite:', error);
      throw error;
    }
  }

  // **************** Helper *************** //

  private mapToChatTopic = (dbTopic: DBModel<DB_Topic>): ChatTopic => ({
    ...dbTopic,
    favorite: !!dbTopic.favorite,
  });
}

export const TopicModel = new _TopicModel();
