'use client'
import { createClientUploadHandler } from '@payloadcms/plugin-cloud-storage/client'
import { upload } from '@vercel/blob/client'
import { formatAdminURL } from 'payload/shared'

export type VercelBlobClientUploadHandlerExtra = {
  addRandomSuffix: boolean
  baseURL: string
  prefix: string
}

export const VercelBlobClientUploadHandler =
  createClientUploadHandler<VercelBlobClientUploadHandlerExtra>({
    handler: async ({
      apiRoute,
      collectionSlug,
      extra: { addRandomSuffix, baseURL, prefix = '' },
      file,
      serverHandlerPath,
      serverURL,
      updateFilename,
    }) => {
      const encodedName = encodeURIComponent(file.name)
      const handlerPath = serverHandlerPath.startsWith('/')
        ? serverHandlerPath
        : `/${serverHandlerPath}`
      const endpointRoute = formatAdminURL({
        adminRoute: '',
        basePath: apiRoute,
        path: handlerPath as `/${string}`,
        serverURL,
      })

      const result = await upload(`${prefix}${encodedName}`, file, {
        access: 'public',
        clientPayload: collectionSlug,
        contentType: file.type,
        handleUploadUrl: endpointRoute,
      })

      // Update filename with suffix from returned url
      if (addRandomSuffix) {
        let uploadedPath = result.url
        try {
          const parsedUrl = new URL(result.url)
          uploadedPath = parsedUrl.pathname.replace(/^\/+/, '')
        } catch {
          const normalizedBaseURL = baseURL.replace(/\/+$/, '')
          uploadedPath = result.url.replace(`${normalizedBaseURL}/`, '')
        }
        updateFilename(decodeURIComponent(uploadedPath))
      }

      return { prefix }
    },
  })
