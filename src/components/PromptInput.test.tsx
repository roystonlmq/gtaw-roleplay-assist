import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PromptInput } from './PromptInput'

describe('PromptInput', () => {
  it('clears input after submission', () => {
    const onSubmit = vi.fn()
    render(<PromptInput onSubmit={onSubmit} disabled={false} />)
    
    const input = screen.getByPlaceholderText('What would you like to roleplay?')
    const button = screen.getByText('Submit')
    
    fireEvent.change(input, { target: { value: 'Test query' } })
    expect(input).toHaveValue('Test query')
    
    fireEvent.click(button)
    
    expect(onSubmit).toHaveBeenCalledWith('Test query')
    expect(input).toHaveValue('')
  })

  it('disables input and button when disabled prop is true', () => {
    const onSubmit = vi.fn()
    render(<PromptInput onSubmit={onSubmit} disabled={true} />)
    
    const input = screen.getByPlaceholderText('What would you like to roleplay?')
    const button = screen.getByText('Submit')
    
    expect(input).toBeDisabled()
    expect(button).toBeDisabled()
  })

  it('does not submit when input is empty', () => {
    const onSubmit = vi.fn()
    render(<PromptInput onSubmit={onSubmit} disabled={false} />)
    
    const button = screen.getByText('Submit')
    
    fireEvent.click(button)
    
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('trims whitespace from input before submission', () => {
    const onSubmit = vi.fn()
    render(<PromptInput onSubmit={onSubmit} disabled={false} />)
    
    const input = screen.getByPlaceholderText('What would you like to roleplay?')
    const button = screen.getByText('Submit')
    
    fireEvent.change(input, { target: { value: '  Test query  ' } })
    fireEvent.click(button)
    
    expect(onSubmit).toHaveBeenCalledWith('Test query')
  })

  it('does not submit when disabled', () => {
    const onSubmit = vi.fn()
    render(<PromptInput onSubmit={onSubmit} disabled={true} />)
    
    const input = screen.getByPlaceholderText('What would you like to roleplay?')
    const button = screen.getByText('Submit')
    
    fireEvent.change(input, { target: { value: 'Test query' } })
    fireEvent.click(button)
    
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits on form enter key', () => {
    const onSubmit = vi.fn()
    render(<PromptInput onSubmit={onSubmit} disabled={false} />)
    
    const input = screen.getByPlaceholderText('What would you like to roleplay?')
    
    fireEvent.change(input, { target: { value: 'Test query' } })
    fireEvent.submit(input.closest('form')!)
    
    expect(onSubmit).toHaveBeenCalledWith('Test query')
    expect(input).toHaveValue('')
  })
})
