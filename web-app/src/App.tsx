import { Button,Box,Text } from '@chakra-ui/react';
function app() {
  return (
    <>
      <Box
        as="header"
        bg="teal.500"
        color="white"
        py={4}
        textAlign="center"
        boxShadow="md"
      >
        <Text fontSize="xl" fontWeight="bold">
          シンプル家計簿
        </Text>
      </Box>
      <Button colorScheme="teal">登録

      </Button>
    </>
  );
}

export default app;