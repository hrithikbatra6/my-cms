'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

const richTextSchema = z.object({
  content: z.string().min(1, 'Content is required'),
})

type RichTextConfig = z.infer<typeof richTextSchema>

interface RichTextFormProps {
  defaultValues?: RichTextConfig
  onSubmit: (config: RichTextConfig) => void
  isLoading?: boolean
}

export function RichTextForm({ defaultValues, onSubmit, isLoading }: RichTextFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<RichTextConfig>({
    resolver: zodResolver(richTextSchema),
    defaultValues: defaultValues || { content: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="content">Content</Label>
        <Textarea
          id="content"
          rows={6}
          placeholder="Enter content..."
          {...register('content')}
        />
        {errors.content && (
          <p className="text-red-500 text-sm">{errors.content.message}</p>
        )}
      </div>
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Saving...' : 'Save Module'}
      </Button>
    </form>
  )
}