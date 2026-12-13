import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, Ref } from 'react';
import styles from './select.module.css';

interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  disabled = false,
  ref,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const listId = `${id}-list`;
  const triggerId = `${id}-trigger`;
  const safeActiveIndex =
    options.length === 0
      ? 0
      : Math.min(activeIndex, Math.max(0, options.length - 1));

  function setButtonRef(node: HTMLButtonElement | null) {
    buttonRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }

  function openList() {
    setActiveIndex(
      Math.max(
        0,
        options.findIndex((option) => option.value === value)
      )
    );
    setOpen(true);
  }

  function selectOption(option: SelectOption<T>) {
    onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openList();
      } else {
        const offset = event.key === 'ArrowDown' ? 1 : -1;
        setActiveIndex((index) =>
          Math.max(0, Math.min(options.length - 1, index + offset))
        );
      }
    } else if (open && (event.key === 'Home' || event.key === 'End')) {
      event.preventDefault();
      setActiveIndex(event.key === 'Home' ? 0 : options.length - 1);
    } else if (open && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      const selected = options[safeActiveIndex];
      if (selected !== undefined) selectOption(selected);
    } else if (open && event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  }

  return (
    <div className={`${styles.field} ${className ?? ''}`} ref={rootRef}>
      <label className={styles.label} id={`${id}-label`} htmlFor={triggerId}>
        {label}
      </label>
      <div className={styles.control}>
        <button
          ref={setButtonRef}
          id={triggerId}
          type="button"
          disabled={disabled || options.length === 0}
          role="combobox"
          className={styles.trigger}
          aria-labelledby={`${id}-label ${id}-value`}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? listId : undefined}
          aria-activedescendant={
            open ? `${id}-option-${safeActiveIndex}` : undefined
          }
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            if (
              !(event.relatedTarget instanceof Node) ||
              !rootRef.current?.contains(event.relatedTarget)
            ) {
              setOpen(false);
            }
          }}
        >
          <span id={`${id}-value`}>
            {options.find((option) => option.value === value)?.label ?? value}
          </span>
          <svg
            className={`${styles.arrow} ${open ? styles.arrowOpen : ''}`}
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m4 6 4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        {open && (
          <div
            className={styles.list}
            id={listId}
            role="listbox"
            aria-labelledby={`${id}-label`}
          >
            {options.map((option, index) => (
              <div
                key={option.value}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={option.value === value}
                className={`${styles.option} ${
                  index === safeActiveIndex ? styles.optionActive : ''
                }`}
                onMouseMove={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectOption(option)}
              >
                {option.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
