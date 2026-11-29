import { type ComponentProps, type ReactNode, useId } from 'react';
import { alphaCopy } from '../../config/alpha';

export const fieldInputClass = 'alpha-input';

export function FieldLabel({
  as: Tag = 'span',
  htmlFor,
  required,
  hint,
  children,
}: {
  as?: 'span' | 'legend' | 'label';
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      htmlFor={Tag === 'label' ? htmlFor : undefined}
      className="flex w-full items-baseline justify-between gap-4 text-sm text-on-overlay"
    >
      {children}
      {(hint || !required) && (
        <span className="text-xs font-light text-on-overlay-muted">
          {hint ?? alphaCopy.optional}
        </span>
      )}
    </Tag>
  );
}

type TextFieldProps = {
  label: string;
  hint?: string;
  multiline?: boolean;
  prefix?: string;
} & ComponentProps<'input'> &
  Pick<ComponentProps<'textarea'>, 'rows'>;

export function TextField({
  label,
  hint,
  multiline,
  prefix,
  required,
  rows = 3,
  ...props
}: TextFieldProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel as="label" htmlFor={id} required={required} hint={hint}>
        {label}
      </FieldLabel>
      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          required={required}
          className={`${fieldInputClass} resize-none`}
          {...(props as ComponentProps<'textarea'>)}
        />
      ) : prefix ? (
        <span className={`${fieldInputClass} flex items-center gap-0.5`}>
          <span className="text-on-overlay-muted">{prefix}</span>
          <input
            id={id}
            required={required}
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-on-overlay-muted"
            {...props}
          />
        </span>
      ) : (
        <input
          id={id}
          required={required}
          className={fieldInputClass}
          {...props}
        />
      )}
    </div>
  );
}
