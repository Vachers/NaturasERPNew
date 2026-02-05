import { getDbClient } from './db-direct'

// Database helper functions for common operations

export async function findOne<T>(
  table: string,
  where: Record<string, any>,
  select?: string[]
): Promise<T | null> {
  const client = await getDbClient()
  
  try {
    const whereClause = Object.entries(where)
      .map(([key, value], index) => `"${key}" = $${index + 1}`)
      .join(' AND ')
    
    const selectClause = select ? select.map(s => `"${s}"`).join(', ') : '*'
    const query = `SELECT ${selectClause} FROM ${table} WHERE ${whereClause} LIMIT 1`
    const values = Object.values(where)
    
    const result = await client.query(query, values)
    await client.end()
    
    return result.rows[0] || null
  } catch (error) {
    await client.end()
    throw error
  }
}

export async function findMany<T>(
  table: string,
  options: {
    where?: Record<string, any>
    select?: string[]
    orderBy?: { field: string; direction: 'ASC' | 'DESC' }
    limit?: number
    offset?: number
  } = {}
): Promise<T[]> {
  const client = await getDbClient()
  
  try {
    let query = `SELECT ${options.select ? options.select.map(s => `"${s}"`).join(', ') : '*'} FROM ${table}`
    const values: any[] = []
    let paramIndex = 1
    
    if (options.where && Object.keys(options.where).length > 0) {
      const whereClause = Object.entries(options.where)
        .map(([key, value]) => {
          values.push(value)
          return `"${key}" = $${paramIndex++}`
        })
        .join(' AND ')
      query += ` WHERE ${whereClause}`
    }
    
    if (options.orderBy) {
      query += ` ORDER BY "${options.orderBy.field}" ${options.orderBy.direction}`
    }
    
    if (options.limit) {
      query += ` LIMIT ${options.limit}`
    }
    
    if (options.offset) {
      query += ` OFFSET ${options.offset}`
    }
    
    const result = await client.query(query, values)
    await client.end()
    
    return result.rows
  } catch (error) {
    await client.end()
    throw error
  }
}

export async function count(
  table: string,
  where?: Record<string, any>
): Promise<number> {
  const client = await getDbClient()
  
  try {
    let query = `SELECT COUNT(*) FROM ${table}`
    const values: any[] = []
    
    if (where && Object.keys(where).length > 0) {
      const whereClause = Object.entries(where)
        .map(([key, value], index) => {
          values.push(value)
          return `"${key}" = $${index + 1}`
        })
        .join(' AND ')
      query += ` WHERE ${whereClause}`
    }
    
    const result = await client.query(query, values)
    await client.end()
    
    return parseInt(result.rows[0].count)
  } catch (error) {
    await client.end()
    throw error
  }
}

export async function create<T>(
  table: string,
  data: Record<string, any>
): Promise<T> {
  const client = await getDbClient()
  
  try {
    const fields = Object.keys(data).map(k => `"${k}"`).join(', ')
    const placeholders = Object.keys(data).map((_, i) => `$${i + 1}`).join(', ')
    const values = Object.values(data)
    
    const query = `INSERT INTO ${table} (${fields}) VALUES (${placeholders}) RETURNING *`
    const result = await client.query(query, values)
    await client.end()
    
    return result.rows[0]
  } catch (error) {
    await client.end()
    throw error
  }
}

export async function update<T>(
  table: string,
  where: Record<string, any>,
  data: Record<string, any>
): Promise<T> {
  const client = await getDbClient()
  
  try {
    const setClause = Object.keys(data)
      .map((key, index) => `"${key}" = $${index + 1}`)
      .join(', ')
    
    const whereClause = Object.keys(where)
      .map((key, index) => `"${key}" = $${Object.keys(data).length + index + 1}`)
      .join(' AND ')
    
    const values = [...Object.values(data), ...Object.values(where)]
    
    const query = `UPDATE ${table} SET ${setClause} WHERE ${whereClause} RETURNING *`
    const result = await client.query(query, values)
    await client.end()
    
    return result.rows[0]
  } catch (error) {
    await client.end()
    throw error
  }
}

export async function deleteOne(
  table: string,
  where: Record<string, any>
): Promise<boolean> {
  const client = await getDbClient()
  
  try {
    const whereClause = Object.entries(where)
      .map(([key, value], index) => `"${key}" = $${index + 1}`)
      .join(' AND ')
    
    const values = Object.values(where)
    
    const query = `DELETE FROM ${table} WHERE ${whereClause}`
    const result = await client.query(query, values)
    await client.end()
    
    return result.rowCount ? result.rowCount > 0 : false
  } catch (error) {
    await client.end()
    throw error
  }
}
