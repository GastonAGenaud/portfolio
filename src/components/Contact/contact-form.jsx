/* eslint-disable react/prop-types */
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  MenuItem,
  OutlinedInput,
  Select,
  Typography,
  Unstable_Grid2 as Grid,
} from '@mui/material';
import React, { useCallback, useState, useRef } from 'react';
import useForm from '@/lib/hooks/use-form';

export const ContactForm = ({ onSuccessfulSubmit }) => {
  const [subject, setSubject] = useState('Job offer');
  const [loading, setLoading] = useState(false);
  const [outputMessage, setOutputMessage] = useState(null);

  const handleSubjectChange = useCallback((event) => {
    setSubject(event.target.value);
  }, []);

  const {
    values: formValues,
    updateValue,
    resetValues,
  } = useForm({
    name: '',
    company: '',
    email: '',
    message: '',
  });

  const values = { ...formValues, subject };
  const { name, company, email, message } = values;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/contactForm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      const responseData = await response.json();
      console.log('Response data:', responseData);

      if (response.status === 200) {
        setOutputMessage(responseData.message);
        resetValues();
        onSuccessfulSubmit();
      } else {
        setOutputMessage(responseData.message);
        console.log('ELSEE');
      }
    } catch (error) {
      setOutputMessage(
        'There was an error sending the message. Please try again later.'
      );
      console.log('CATCH');
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const formRef = useRef(null);

  return (
    <form onSubmit={handleSubmit} ref={formRef}>
      <Grid container spacing={3}>
        <Grid xs={12} sm={6}>
          <FormControl fullWidth>
            <FormLabel
              htmlFor="contact-name"
              sx={{
                color: 'text.primary',
                mb: 1,
              }}
            >
              Full Name *
            </FormLabel>
            <OutlinedInput
              id="contact-name"
              name="name"
              required
              onChange={updateValue}
              value={name}
            />
          </FormControl>
        </Grid>
        <Grid xs={12} sm={6}>
          <FormControl fullWidth>
            <FormLabel
              htmlFor="contact-company"
              sx={{
                color: 'text.primary',
                mb: 1,
              }}
            >
              Company Name*
            </FormLabel>
            <OutlinedInput
              id="contact-company"
              name="company"
              required
              onChange={updateValue}
              value={company}
            />
          </FormControl>
        </Grid>
        <Grid xs={12} sm={12}>
          <FormControl fullWidth>
            <FormLabel
              htmlFor="contact-email"
              sx={{
                color: 'text.primary',
                mb: 1,
              }}
            >
              Work Email *
            </FormLabel>
            <OutlinedInput
              id="contact-email"
              name="email"
              type="email"
              required
              onChange={updateValue}
              value={email}
            />
          </FormControl>
        </Grid>
        <Grid xs={12}>
          <FormControl fullWidth>
            <FormLabel
              id="contact-subject-label"
              sx={{
                color: 'text.primary',
                mb: 1,
              }}
            >
              Subject
            </FormLabel>
            <Select
              labelId="contact-subject-label"
              fullWidth
              required
              value={subject}
              onChange={handleSubjectChange}
            >
              <MenuItem value={'Job offer'}>Job offer</MenuItem>
              <MenuItem value={'Interview'}>Interview</MenuItem>
              <MenuItem value={'Other'}>Other</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid xs={12}>
          <FormControl fullWidth>
            <FormLabel
              htmlFor="contact-message"
              sx={{
                color: 'text.primary',
                mb: 1,
              }}
            >
              Message
            </FormLabel>
            <OutlinedInput
              id="contact-message"
              fullWidth
              name="message"
              required
              multiline
              rows={6}
              onChange={updateValue}
              value={message}
            />
          </FormControl>
        </Grid>
      </Grid>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mt: 3,
        }}
      >
        <Button
          fullWidth
          size="large"
          variant="contained"
          className="text-white hover:text-white bg-gradient-to-r from-orange-400 to-red-600  hover:from-red-400 hover:to-red-600"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Sending..' : `Let's Talk`}
        </Button>
      </Box>
      <Typography color="text.secondary" sx={{ mt: 3 }} variant="body2">
        I appreciate your interest and am looking forward to hearing from you
        soon!
      </Typography>
      {/* role="status": the result of sending is announced to screen readers.
          The explicit colour keeps it readable on the white panel. */}
      <p
        role="status"
        className={`text-md lg:text-base mt-6 text-slate-600 ${
          !outputMessage ? 'animate-pulse motion-reduce:animate-none' : ''
        }`}
      >
        {outputMessage || 'Awaiting Submission...'}
      </p>
    </form>
  );
};
