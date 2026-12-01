import { deleteMethod } from '@/actions/paymentMethod/delete-method-action';
import { Methods } from '@/src/schemas'
import { IconButton } from '@mui/material'
import {  Trash2 } from 'lucide-react'
import React, { startTransition, useActionState } from 'react'
import { useRouter } from 'next/navigation';
import { useActionFeedback } from '@/src/hooks/useActionFeedback';

export default function BtnDeleteMethod({methodId} : {methodId : Methods['id']}) {
    const router = useRouter()
      const deleteMethodWithId = deleteMethod.bind(null, methodId);
      const [state, dispatch, isPending] = useActionState(deleteMethodWithId, {
        errors: [],
        success: "",
      });
    
      const handleClick = () => {
        startTransition(() => {
          dispatch();
        });
      };
    
      useActionFeedback(state, {
        onSuccess: () => {
          router.refresh();
        },
      });
  return (
    <IconButton disabled={isPending} onClick={handleClick}>
      <Trash2  className='size-5 -mt-1 cursor-pointer text-red-600 hover:text-red-800 transition-all disabled:opacity-60' strokeWidth={1.5}/>
    </IconButton>
  )
}
