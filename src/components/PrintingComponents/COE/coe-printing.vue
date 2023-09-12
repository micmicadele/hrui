<script setup>
import { toRefs, ref } from "vue";

const props = defineProps({
  data: Object,
  reportType: String,
});

const { data, reportType } = toRefs(props);



const fullName = `${prefixName} ${fname.trim()} ${mname.trim() != "" ? mname.trim().substring(0, 1) + "." : ""
    } ${lname.trim()}`;

  let daySup = "";
  const newDate = new Date();
  const month = newDate.toLocaleString("en-US", { month: "long" });
  const date = `${newDate.getDate()}`;
  const year = newDate.getFullYear();

  const lastDigitDate = date.substring(-1);
  if (+lastDigitDate == 1) {
    daySup = "st";
  } else if (+lastDigitDate == 2) {
    daySup = "nd";
  } else if (+lastDigitDate == 3) {
    daySup = "rd";
  } else {
    daySup = "th";
  }

  let amount = 0;
  if (payFreq === "Monthly" && +type === 2) {
    amount = +salary;
  } else if (payFreq === "Monthly" && +type === 3) {
    amount = +salary * 13;
  } else if (payFreq === "Semi-Monthly" && +type === 2) {
    amount = +salary * 26;
  } else if (payFreq === "Semi-Monthly" && +type === 3) {
    amount = +salary * 26 * 13;
  }


  
  let content = "";
  if (type == 2 || type == 3) {
    const variableLine = type == 2 ? "monthly" : "an annually";
    content = (
      <>
        <Typography ml={5} mr={3}>
          This is to certify that <span style={highlightStyle}>{fullName}</span>{" "}
          is a bonafide employee of{" "}
          <span style={highlightStyle}>{getBusinessName(busname.trim())},</span> from
          <span> {DateDisplayFormat(dhired)}</span> up to present as{" "}
          <span>{positn.trim()}</span>, with {variableLine} gross income of{" "}
          <span>{ParseCurrency(amount)}</span>, inclusive of other benefits.
        </Typography>

        <Typography mt={5} ml={5} mr={3}>
          This certification is being issued upon the request of
          <span>
            {" "}
            {prefixName} {lname}
          </span>{" "}
          as requirement for {sex === "Male" ? "his" : "her"}{" "}
          {reason.toLowerCase()}.
        </Typography>
      </>
    );
  } else if (type == 4) {
    content = (
      <>
        <Typography ml={5} mr={3}>
          This is to certify that <span style={highlightStyle}>{fullName}</span>{" "}
          has been employed with{" "}
          <span style={highlightStyle}>{getBusinessName(busname.trim())},</span> from
          <span> {DateDisplayFormat(dhired)}</span> up to{" "}
          <span> {DateDisplayFormat(separatedate)}</span> a{" "}
          <span>{positn.trim()}</span>.
        </Typography>

        <Typography mt={5} ml={5} mr={3}>
          This certification is being issued upon the request of
          <span>
            {" "}
            {prefixName} {lname}
          </span>
          . On going checking of final pay, hence clearance is still on process.
        </Typography>
      </>
    );
  } else if (type == 5 || type == 1) {
    content = (
      <>
        <Typography ml={5} mr={3}>
          This is to certify that <span style={highlightStyle}>{fullName}</span>{" "}
          has been employed with{" "}
          <span style={highlightStyle}>{getBusinessName(busname.trim())},</span> from
          <span> {DateDisplayFormat(dhired)}</span> up to{" "}
          <span> {DateDisplayFormat(separatedate)}</span> a{" "}
          <span>{positn.trim()}</span>.
        </Typography>
      </>
    );
  }""
</script>

<template>
  <div>   <Box
        color="black"

        ref={ref}
      >

        <Stack mt={35} mb={20}
          display="flex"
          alignItems="center"
          width="100%"
          height="100%"
          sx={{ fontFamily: "Arial" }}
        >
          <Stack display="flex" flexDirection="column" justifyContent="center">
            <Typography
              variant="h5"
              textAlign="center"
              sx={{
                letterSpacing: 10,
                textTransform: "uppercase",
                fontWeight: "bold",
              }}
            >
              Certification
            </Typography>
            <Box width={700} mt={5} ml={3}>
              <Box width="100%">
                <Typography>To Whom May It Concern:</Typography>
              </Box>
              <Box
                width="100%"
                mt={5}
                sx={{ textIndent: 40, textAlign: "justify" }}
              >
                {content}
                <Typography mt={5} ml={5}>
                  Done in Makati City this <span>{date}</span>
                  <sup>{daySup}</sup> day of{" "}
                  <span>
                    {month}, {year}
                  </span>
                  .
                </Typography>

                <Box
                  textAlign="center"
                  mt={6}
                  mr={3}
                  textTransform="uppercase"
                  marginLeft="auto"
                  display="flex"
                  alignItems="end"
                  flexDirection="column"
                >
                  <Box >
                    <Typography fontWeight="bold">
                      Ms. Evan Rojales-Mojica
                    </Typography>
                    <Typography>HRMD Manager</Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Stack>

        </Stack>
</div>
</template>
