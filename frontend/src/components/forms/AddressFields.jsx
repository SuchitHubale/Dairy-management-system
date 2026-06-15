import Input from '../ui/Input';

export default function AddressFields({ register, prefix = 'address' }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Street" {...register(`${prefix}.street`)} />
      <Input label="City" {...register(`${prefix}.city`)} />
      <Input label="State" {...register(`${prefix}.state`)} />
      <Input label="Zip code" {...register(`${prefix}.zipCode`)} />
      <Input label="Country" className="sm:col-span-2" {...register(`${prefix}.country`)} />
    </div>
  );
}
